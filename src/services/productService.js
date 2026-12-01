import { supabase, isSupabaseConfigured } from "../config/supabaseClient";
import { CATEGORIES } from "../config/brand";
import { DEMO_PRODUCTS } from "../data/demoProducts";

// Production build mein demo data KABHI nahi dikhta. Local dev mein .env ke switch se.
const USE_SUPABASE =
  isSupabaseConfigured && (import.meta.env.PROD || import.meta.env.VITE_USE_SUPABASE_PRODUCTS === "true");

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

async function load() {
  if (!USE_SUPABASE) {
    if (import.meta.env.PROD) throw new Error("The store is not configured.");
    return DEMO_PRODUCTS;
  }
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(mapRow);
}

// 30 second ka cache: ek page par kai components ek saath products maangte hain
const TTL = 30_000;
let cache = { at: 0, data: null, promise: null };

export function clearProductCache() {
  cache = { at: 0, data: null, promise: null };
}

export async function getProducts() {
  if (cache.data && Date.now() - cache.at < TTL) return cache.data;
  if (cache.promise) return cache.promise;
  cache.promise = load()
    .then((data) => {
      cache = { at: Date.now(), data, promise: null };
      return data;
    })
    .catch((err) => {
      cache.promise = null;
      throw err;
    });
  return cache.promise;
}