import { supabase } from "../config/supabaseClient";
import { normalizePhone } from "../utils/validators";

export async function getMyOrders(userId) {
  // Guest orders (same confirmed email) ko account se jodo. Fail ho to ignore.
  try {
    await supabase.rpc("claim_my_guest_orders");
  } catch {
    /* ignore */
  }

  const { data, error } = await supabase
    .from("orders")
    .select(
      `id, order_number, status, payment_method, payment_status, subtotal, shipping_charge, total,
       shipping_address, created_at,
       order_items ( product_id, product_name, size, color, unit_price, quantity, line_total )`
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load your orders. Please try again.");

  return data.map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    status: o.status,
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    subtotal: Number(o.subtotal),
    shipping: Number(o.shipping_charge),
    total: Number(o.total),
    address: o.shipping_address,
    createdAt: o.created_at,
    items: (o.order_items ?? []).map((i) => ({
      productId: i.product_id,
      name: i.product_name,
      size: i.size,
      color: i.color,
      unitPrice: Number(i.unit_price),
      qty: i.quantity,
      lineTotal: Number(i.line_total),
    })),
  }));
}

export async function updateProfile({ fullName, phone }) {
  const { error } = await supabase.rpc("update_my_profile", {
    p_full_name: fullName.trim(),
    p_phone: normalizePhone(phone) || null,
  });
  if (error) {
    if (error.code === "P0001") throw new Error(error.message);
    throw new Error("Could not update your profile. Please try again.");
  }
}