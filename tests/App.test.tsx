import { ChakraProvider } from "@chakra-ui/react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Record } from "../src/domain/record";
import App from "../src/App";
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from "../src/data/recordRepository";

jest.mock("../src/data/recordRepository", () => ({
  createRecord: jest.fn(),
  deleteRecord: jest.fn(),
  listRecords: jest.fn(),
  updateRecord: jest.fn(),
}));

function renderApp() {
  return render(
    <ChakraProvider>
      <App />
    </ChakraProvider>,
  );
}

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(listRecords).mockResolvedValue([]);
  jest.mocked(createRecord).mockImplementation(async ({ title, time }) => {
    return new Record("new-record", title, String(time));
  });
  jest.mocked(deleteRecord).mockResolvedValue(undefined);
  jest.mocked(updateRecord).mockImplementation(async (id, { title, time }) => {
    return new Record(id, title, String(time));
  });
});

describe("学習記録画面", () => {
  it("データ取得中にローディング表示を出す", () => {
    jest
      .mocked(listRecords)
      .mockImplementation(() => new Promise<Record[]>(() => {}));

    renderApp();

    expect(screen.getByRole("status")).toHaveTextContent("読み込み中...");
  });

  it("タイトルと取得した記録、合計時間を表示する", async () => {
    jest
      .mocked(listRecords)
      .mockResolvedValue([new Record("1", "Reactの学習", "1.5")]);

    renderApp();

    expect(
      screen.getByRole("heading", { name: "学習記録アプリ" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Reactの学習")).toBeInTheDocument();
    expect(screen.getByText("1.5時間")).toBeInTheDocument();
    expect(screen.getByText("合計時間：1.5 / 1000 (h)")).toBeInTheDocument();
  });

  it("新規登録ボタンからタイトル付きモーダルを開く", async () => {
    renderApp();

    fireEvent.click(await screen.findByRole("button", { name: "新規登録" }));

    expect(
      screen.getByRole("heading", { name: "新規登録" }),
    ).toBeInTheDocument();
  });

  it("記録を登録し、成功後にフォームをリセットする", async () => {
    renderApp();

    fireEvent.click(await screen.findByRole("button", { name: "新規登録" }));
    fireEvent.change(screen.getByRole("textbox", { name: /学習内容/ }), {
      target: { value: "React Hooks" },
    });
    fireEvent.change(screen.getByRole("spinbutton", { name: /学習時間/ }), {
      target: { value: "2.5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "登録" }));

    await waitFor(() => {
      expect(createRecord).toHaveBeenCalledWith({
        title: "React Hooks",
        time: 2.5,
      });
    });
    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "新規登録" }),
      ).not.toBeInTheDocument();
    });
    expect(await screen.findByText("React Hooks")).toBeInTheDocument();
    expect(screen.getByText("合計時間：2.5 / 1000 (h)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "新規登録" }));
    expect(screen.getByRole("textbox", { name: /学習内容/ })).toHaveValue("");
    expect(screen.getByRole("spinbutton", { name: /学習時間/ })).toHaveValue(
      null,
    );
  });

  it("記録を削除して一覧から取り除く", async () => {
    jest
      .mocked(listRecords)
      .mockResolvedValue([new Record("1", "削除する記録", "1")]);

    renderApp();

    fireEvent.click(
      await screen.findByRole("button", { name: "「削除する記録」を削除" }),
    );

    await waitFor(() => {
      expect(deleteRecord).toHaveBeenCalledWith("1");
    });
    expect(screen.queryByText("削除する記録")).not.toBeInTheDocument();
  });

  it("編集ボタンから既存値入りの記録編集モーダルを開く", async () => {
    jest
      .mocked(listRecords)
      .mockResolvedValue([new Record("1", "編集前の内容", "1.5")]);

    renderApp();

    fireEvent.click(
      await screen.findByRole("button", { name: "「編集前の内容」を編集" }),
    );

    expect(
      screen.getByRole("heading", { name: "記録編集" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /学習内容/ })).toHaveValue(
      "編集前の内容",
    );
    expect(screen.getByRole("spinbutton", { name: /学習時間/ })).toHaveValue(
      1.5,
    );
  });

  it("編集内容を保存すると一覧を更新してフォームをクリアする", async () => {
    jest
      .mocked(listRecords)
      .mockResolvedValue([new Record("1", "編集前の内容", "1.5")]);

    renderApp();

    fireEvent.click(
      await screen.findByRole("button", { name: "「編集前の内容」を編集" }),
    );
    fireEvent.change(screen.getByRole("textbox", { name: /学習内容/ }), {
      target: { value: "編集後の内容" },
    });
    fireEvent.change(screen.getByRole("spinbutton", { name: /学習時間/ }), {
      target: { value: "2.5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "保存" }));

    await waitFor(() => {
      expect(updateRecord).toHaveBeenCalledWith("1", {
        title: "編集後の内容",
        time: 2.5,
      });
    });
    expect(await screen.findByText("編集後の内容")).toBeInTheDocument();
    expect(screen.queryByText("編集前の内容")).not.toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "記録編集" }),
      ).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "新規登録" }));
    expect(screen.getByRole("textbox", { name: /学習内容/ })).toHaveValue("");
    expect(screen.getByRole("spinbutton", { name: /学習時間/ })).toHaveValue(
      null,
    );
  });

  it("編集をキャンセルすると更新せずに閉じる", async () => {
    jest
      .mocked(listRecords)
      .mockResolvedValue([new Record("1", "編集前の内容", "1.5")]);

    renderApp();

    fireEvent.click(
      await screen.findByRole("button", { name: "「編集前の内容」を編集" }),
    );
    fireEvent.change(screen.getByRole("textbox", { name: /学習内容/ }), {
      target: { value: "保存しない内容" },
    });
    fireEvent.click(screen.getByRole("button", { name: "キャンセル" }));

    expect(updateRecord).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "記録編集" }),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByText("編集前の内容")).toBeInTheDocument();
  });

  it("内容と時間が未入力ならそれぞれ必須エラーを表示する", async () => {
    renderApp();

    fireEvent.click(await screen.findByRole("button", { name: "新規登録" }));
    fireEvent.click(screen.getByRole("button", { name: "登録" }));

    expect(await screen.findByText("内容の入力は必須です")).toBeInTheDocument();
    expect(screen.getByText("時間の入力は必須です")).toBeInTheDocument();
    expect(createRecord).not.toHaveBeenCalled();
  });

  it("負の学習時間は登録せずエラーを表示する", async () => {
    renderApp();

    fireEvent.click(await screen.findByRole("button", { name: "新規登録" }));
    fireEvent.change(screen.getByRole("textbox", { name: /学習内容/ }), {
      target: { value: "React Hooks" },
    });
    fireEvent.change(screen.getByRole("spinbutton", { name: /学習時間/ }), {
      target: { value: "-1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "登録" }));

    expect(
      await screen.findByText("時間は0以上である必要があります"),
    ).toBeInTheDocument();
    expect(createRecord).not.toHaveBeenCalled();
  });
});
