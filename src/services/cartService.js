import { supabase } from "../config/supabaseClient";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Demo products ke ids uuid nahi hote, unhe server cart mein nahi bhejte.
export const isUuid = (v) => UUID_RE.test(String(v));

export const toRow = (userId, i) => ({
  user_id: userId,
  product_id: i.productId,
  size: i.size ?? "",
  color: i.color ?? "",
  qty: i.qty,
});

export async function fetchServerCart(userId) {
  const { data, error } = await supabase
    .from("cart_items")
    .select("product_id, size, color, qty")
    .eq("user_id", userId);
  if (error) throw error;
  return data;
}

export async function upsertServerCart(rows) {
  if (!rows.length) return;
  const { error } = await supabase
    .from("cart_items")
    .upsert(rows, { onConflict: "user_id,product_id,size,color" });
  if (error) throw error;
}

export async function deleteServerCartItem(userId, item) {
  await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", item.productId)
    .eq("size", item.size ?? "")
    .eq("color", item.color ?? "");
}

export async function clearServerCart(userId) {
  await supabase.from("cart_items").delete().eq("user_id", userId);
}