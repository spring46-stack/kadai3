import { Record } from "../domain/record";

export function mapSupabaseRecord(value: unknown): Record {
  if (typeof value !== "object" || value === null) {
    throw new Error("Supabaseから不正な学習記録データが返されました。");
  }

  const row = value as {
    id?: unknown;
    title?: unknown;
    time?: unknown;
  };

  if (
    typeof row.id !== "string" ||
    typeof row.title !== "string" ||
    (typeof row.time !== "string" && typeof row.time !== "number")
  ) {
    throw new Error("Supabaseから不正な学習記録データが返されました。");
  }

  return new Record(row.id, row.title, String(row.time));
}
