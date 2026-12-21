import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Record } from "../domain/record";
import { mapSupabaseRecord } from "./recordMapper";

type NewRecord = {
  title: string;
  time: number;
};

let supabaseClient: SupabaseClient | undefined;

function getSupabaseClient(): SupabaseClient {
  if (supabaseClient) {
    return supabaseClient;
  }

  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonymousKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !anonymousKey) {
    throw new Error(
      "Supabaseの設定がありません。.env.localにVITE_SUPABASE_URLとVITE_SUPABASE_ANON_KEYを設定してください。",
    );
  }

  supabaseClient = createClient(url, anonymousKey);
  return supabaseClient;
}

export async function listRecords(): Promise<Record[]> {
  const { data, error } = await getSupabaseClient()
    .from("records")
    .select("id, title, time");

  if (error) {
    throw error;
  }

  const rows: unknown[] = data ?? [];
  return rows.map(mapSupabaseRecord);
}

export async function createRecord(input: NewRecord): Promise<Record> {
  const { data, error } = await getSupabaseClient()
    .from("records")
    .insert({ title: input.title, time: input.time })
    .select("id, title, time")
    .single();

  if (error) {
    throw error;
  }

  return mapSupabaseRecord(data);
}

export async function updateRecord(
  id: string,
  input: NewRecord,
): Promise<Record> {
  const { data, error } = await getSupabaseClient()
    .from("records")
    .update({ title: input.title, time: input.time })
    .eq("id", id)
    .select("id, title, time")
    .single();

  if (error) {
    throw error;
  }

  return mapSupabaseRecord(data);
}

export async function deleteRecord(id: string): Promise<void> {
  const { data, error } = await getSupabaseClient()
    .from("records")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    throw error;
  }

  if (!data || data.length === 0) {
    throw new Error("削除対象が見つからないか、削除権限がありません。");
  }
}
