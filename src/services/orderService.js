import { supabase, isSupabaseConfigured } from "../config/supabaseClient";
import { normalizePhone } from "../utils/validators";

export class OrderError extends Error {}

export async function getShopSettings() {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from("shop_settings")
    .select("flat_shipping_charge, free_shipping_above, online_payments_enabled, upi_enabled, upi_id, upi_payee_name")
    .maybeSingle();
  if (error || !data) return null;
  return {
    flatShippingCharge: Number(data.flat_shipping_charge),
    freeShippingAbove: data.free_shipping_above != null ? Number(data.free_shipping_above) : null,
    onlinePaymentsEnabled: Boolean(data.online_payments_enabled),
    upiEnabled: Boolean(data.upi_enabled),
    upiId: data.upi_id ?? null,
    upiPayeeName: data.upi_payee_name ?? null,
  };
}

// Browser sirf product_id, size, color, qty bhejta hai. Koi price ya total NAHI.
export async function placeOrder({ form, items, paymentMethod, idempotencyKey }) {
  if (!isSupabaseConfigured) {
    throw new OrderError("Orders are not available right now. Please contact us on WhatsApp.");
  }

  const { data, error } = await supabase.rpc("place_order", {
    p_customer: {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: normalizePhone(form.phone),
    },
    p_address: {
      line1: form.line1.trim(),
      line2: form.line2.trim(),
      landmark: form.landmark.trim(),
      city: form.city.trim(),
      state: form.state,
      pincode: form.pincode.trim(),
    },
    p_items: items.map((i) => ({
      product_id: i.productId,
      size: i.size,
      color: i.color,
      qty: i.qty,
    })),
    p_payment_method: paymentMethod,
    p_notes: form.notes.trim() || null,
    p_idempotency_key: idempotencyKey,
  });

  if (error) {
    // P0001 = humare apne (safe) validation messages. Baaki errors generic dikhte hain.
    if (error.code === "P0001") throw new OrderError(error.message);
    throw new OrderError("We could not place your order. Please try again or contact us on WhatsApp.");
  }

  return {
    orderId: data.order_id,
    orderNumber: data.order_number,
    subtotal: Number(data.subtotal),
    shipping: Number(data.shipping),
    total: Number(data.total),
    paymentMethod: data.payment_method,
    paymentStatus: data.payment_status,
  };
}

// Customer UPI payment ke baad apna UTR / reference number jama karta hai
export async function submitUpiReference(orderId, reference) {
  const { error } = await supabase.rpc("submit_upi_payment", {
    p_order_id: orderId,
    p_reference: reference.trim(),
  });
  if (error) {
    if (error.code === "P0001") throw new OrderError(error.message);
    throw new OrderError("Could not save the reference number. Please try again or send it to us on WhatsApp.");
  }
}