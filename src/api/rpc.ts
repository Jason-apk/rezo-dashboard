import { supabase } from "@/lib/supabase";

export async function callRpc<T>(
  fn: string,
  args?: Record<string, unknown>,
): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) {
    throw new Error(`[${fn}] ${error.message}`);
  }
  return data as T;
}