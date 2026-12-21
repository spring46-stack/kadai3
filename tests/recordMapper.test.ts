import { mapSupabaseRecord } from "../src/data/recordMapper";
import { Record } from "../src/domain/record";

describe("mapSupabaseRecord", () => {
  it("Supabaseの行をRecordクラスのインスタンスに変換する", () => {
    const record = mapSupabaseRecord({
      id: "record-1",
      title: "Reactの学習",
      time: 1.5,
    });

    expect(record).toBeInstanceOf(Record);
    expect(record).toEqual(new Record("record-1", "Reactの学習", "1.5"));
  });

  it("不正なSupabaseデータを拒否する", () => {
    expect(() => mapSupabaseRecord({ id: 1, title: "不正", time: 1 })).toThrow(
      "Supabaseから不正な学習記録データが返されました。",
    );
  });
});
