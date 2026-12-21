import { render, screen } from "@testing-library/react";
import App from "../src/App";

describe("App", () => {
  it("renders the welcome heading", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "開発を始めましょう",
      }),
    ).toBeInTheDocument();
  });
});
