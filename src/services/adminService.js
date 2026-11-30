import { supabase } from "../config/supabaseClient";
import { deleteProductImage } from "./storageService";

export class AdminError extends Error {}

function fail(error, fallback = "Something went wrong. Please try again.") {
  if (error?.code === "P0001") throw new AdminError(error.message);
  if (error?.code === "23503") throw new AdminError("This item is still in use, so it cannot be deleted.");
  if (error?.code === "23505") throw new AdminError("An item with the same unique value already exists.");
  if (error?.code === "23514") throw new AdminError("Some values are not allowed. Please check the form.");
  if (error?.code === "42501") throw new AdminError("You are not authorized to do this.");
  throw new AdminError(fallback);
}

// PostgREST filter syntax todne wale characters hata dete hain
const cleanSearch = (s) => (s || "").trim().slice(0, 60).replace(/[^\p{L}\p{N}\s@.+-]/gu, "");
const num = (v) => (v == null ? null : Number(v));

/* ---------------- Dashboard ---------------- */
export async function getDashboardStats() {
  const { data, error } = await supabase.rpc("admin_dashboard_stats");
  if (error) fail(error, "Could not load dashboard data.");
  return {
    totalOrders: data.total_orders,
    pendingOrders: data.pending_orders,
    totalProducts: data.total_products,
    activeProducts: data.active_products,
    totalCustomers: data.total_customers,
    totalRevenue: Number(data.total_revenue),
    collectedRevenue: Number(data.collected_revenue),
    newBookings: data.new_bookings,
    ordersByStatus: data.orders_by_status ?? {},
    daily: (data.daily ?? []).map((d) => ({ day: d.day, revenue: Number(d.revenue), orders: d.orders })),
    lowStock: data.low_stock ?? [],
  };
}

/* ---------------- Orders ---------------- */
export async function listOrders({ search = "", status = "", payment = "", page = 1, pageSize = 20 }) {
  const from = (page - 1) * pageSize;
  let q = supabase
    .from("orders")
    .select(
      `id, order_number, status, payment_method, payment_status, subtotal, shipping_charge, total,
       customer_name, customer_email, customer_phone, shipping_address, notes, created_at,
       order_items ( product_name, size, color, unit_price, quantity, line_total )`,
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (status) q = q.eq("status", status);
  if (payment) q = q.eq("payment_status", payment);
  const term = cleanSearch(search);
  if (term) {
    q = q.or(
      `order_number.ilike.%${term}%,customer_name.ilike.%${term}%,customer_phone.ilike.%${term}%,customer_email.ilike.%${term}%`
    );
  }

  const { data, error, count } = await q;
  if (error) fail(error, "Could not load orders.");

  return {
    total: count ?? 0,
    orders: data.map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      status: o.status,
      paymentMethod: o.payment_method,
      paymentStatus: o.payment_status,
      paymentref: o.payment_ref,
      payment_submitted_at: o.payment_submitted_at,
      subtotal: Number(o.subtotal),
      shipping: Number(o.shipping_charge),
      total: Number(o.total),
      customerName: o.customer_name,
      customerEmail: o.customer_email,
      customerPhone: o.customer_phone,
      address: o.shipping_address,
      notes: o.notes,
      createdAt: o.created_at,
      items: (o.order_items ?? []).map((i) => ({
        name: i.product_name,
        size: i.size,
        color: i.color,
        unitPrice: Number(i.unit_price),
        qty: i.quantity,
        lineTotal: Number(i.line_total),
      })),
    })),
  };
}

export async function updateOrder(orderId, { status, paymentStatus }) {
  const { data, error } = await supabase.rpc("admin_update_order", {
    p_order_id: orderId,
    p_status: status ?? null,
    p_payment_status: paymentStatus ?? null,
  });
  if (error) fail(error, "Could not update the order.");
  return { status: data.status, paymentStatus: data.payment_status };
}

/* ---------------- Products ---------------- */
export async function listAdminProducts({ search = "", category = "", status = "", page = 1, pageSize = 15 }) {
  const from = (page - 1) * pageSize;
  let q = supabase
    .from("products")
    .select(
      "id, name, category_slug, price, original_price, images, is_active, is_new, is_best_seller, is_demo, created_at, inventory ( size, quantity )",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (category) q = q.eq("category_slug", category);
  if (status === "active") q = q.eq("is_active", true);
  if (status === "hidden") q = q.eq("is_active", false);
  const term = cleanSearch(search);
  if (term) q = q.ilike("name", `%${term}%`);

  const { data, error, count } = await q;
  if (error) fail(error, "Could not load products.");

  return {
    total: count ?? 0,
    products: data.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category_slug,
      price: num(p.price),
      originalPrice: num(p.original_price),
      images: p.images ?? [],
      isActive: p.is_active,
      isNew: p.is_new,
      isBestSeller: p.is_best_seller,
      isDemo: p.is_demo,
      stock: p.inventory ?? [],
    })),
  };
}

export async function getAdminProduct(id) {
  const { data, error } = await supabase
    .from("products")
    .select("*, inventory ( size, quantity )")
    .eq("id", id)
    .maybeSingle();
  if (error) fail(error, "Could not load the product.");
  return data;
}

export async function saveProduct(id, product, inventory) {
  const { data, error } = await supabase.rpc("admin_save_product", {
    p_id: id ?? null,
    p_product: product,
    p_inventory: inventory,
  });
  if (error) fail(error, "Could not save the product.");
  return data;
}

export async function setProductActive(id, isActive) {
  const { error } = await supabase.from("products").update({ is_active: isActive }).eq("id", id);
  if (error) fail(error, "Could not update the product.");
}

export async function deleteProduct(id, images = []) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) fail(error, "Could not delete the product.");
  // Row delete hone ke baad uski photos bhi storage se hata dete hain
  await Promise.all(images.map((url) => deleteProductImage(url).catch(() => {})));
}

/* ---------------- Categories ---------------- */
export async function listAdminCategories() {
  const [cats, prods] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order").order("name"),
    supabase.from("products").select("category_slug"),
  ]);
  if (cats.error) fail(cats.error, "Could not load categories.");

  const counts = {};
  (prods.data ?? []).forEach((p) => {
    counts[p.category_slug] = (counts[p.category_slug] ?? 0) + 1;
  });
  return cats.data.map((c) => ({
    slug: c.slug,
    name: c.name,
    blurb: c.blurb ?? "",
    sortOrder: c.sort_order,
    isActive: c.is_active,
    productCount: counts[c.slug] ?? 0,
  }));
}

export async function saveCategory(cat, isNew) {
  const row = { name: cat.name.trim(), blurb: cat.blurb.trim() || null, sort_order: Number(cat.sortOrder) || 0, is_active: cat.isActive };
  const { error } = isNew
    ? await supabase.from("categories").insert({ slug: cat.slug, ...row })
    : await supabase.from("categories").update(row).eq("slug", cat.slug);
  if (error) fail(error, "Could not save the category.");
}

export async function deleteCategory(slug) {
  const { error } = await supabase.from("categories").delete().eq("slug", slug);
  if (error) {
    if (error.code === "23503") throw new AdminError("This category still has products. Move or delete them first, or hide the category instead.");
    fail(error, "Could not delete the category.");
  }
}

/* ---------------- Bookings ---------------- */
export async function listBookings({ status = "", page = 1, pageSize = 20 }) {
  const from = (page - 1) * pageSize;
  let q = supabase
    .from("bookings")
    .select("id, booking_ref, customer_name, customer_phone, preferred_date, category_slug, requirement, status, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);
  if (status) q = q.eq("status", status);

  const { data, error, count } = await q;
  if (error) fail(error, "Could not load appointments.");
  return { total: count ?? 0, bookings: data };
}

export async function updateBookingStatus(id, status) {
  const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
  if (error) fail(error, "Could not update the appointment.");
}
/* ---------------- Settings (shipping + UPI) ---------------- */
export async function getAdminSettings() {
  const { data, error } = await supabase
    .from("shop_settings")
    .select("flat_shipping_charge, free_shipping_above, upi_enabled, upi_id, upi_payee_name")
    .maybeSingle();
  if (error || !data) fail(error ?? {}, "Could not load settings.");
  return {
    flatShipping: Number(data.flat_shipping_charge),
    freeAbove: data.free_shipping_above != null ? Number(data.free_shipping_above) : null,
    upiEnabled: Boolean(data.upi_enabled),
    upiId: data.upi_id ?? "",
    upiName: data.upi_payee_name ?? "",
  };
}

export async function saveSettings(v) {
  const { error } = await supabase.rpc("admin_update_settings", {
    p_flat_shipping: Number(v.flatShipping),
    p_free_above: v.freeAbove === "" ? null : Number(v.freeAbove),
    p_upi_enabled: v.upiEnabled,
    p_upi_id: v.upiId.trim() || null,
    p_upi_name: v.upiName.trim() || null,
  });
  if (error) fail(error, "Could not save settings.");
}