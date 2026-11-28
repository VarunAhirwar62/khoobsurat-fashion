import { supabase, isSupabaseConfigured } from "../config/supabaseClient";
import { CATEGORIES } from "../config/brand";
import { DEMO_PRODUCTS } from "../data/demoProducts";

// .env mein VITE_USE_SUPABASE_PRODUCTS=true ho to Supabase, warna demo data.
// NOTE: Checkout sirf Supabase products ke saath chalta hai (server price wahin se leta hai).
const USE_SUPABASE =
  isSupabaseConfigured && import.meta.env.VITE_USE_SUPABASE_PRODUCTS === "true";

function mapRow(row) {
  const tone = CATEGORIES.find((c) => c.slug === row.category_slug)?.tone ?? ["#E8DCC8", "#C9AE82"];
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    category: row.category_slug,
    price: row.price != null ? Number(row.price) : null,
    originalPrice: row.original_price != null ? Number(row.original_price) : null,
    images: row.images ?? [],
    sizes: row.sizes ?? [],
    colors: row.colors ?? [],
    isNew: Boolean(row.is_new),
    isBestSeller: Boolean(row.is_best_seller),
    isDemo: Boolean(row.is_demo),
    tone,
  };
}

export async function getProducts() {
  if (!USE_SUPABASE) return DEMO_PRODUCTS;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map(mapRow);
}