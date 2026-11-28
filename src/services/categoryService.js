import { supabase } from "../config/supabaseClient";
import { CATEGORIES } from "../config/brand";

// Database se categories. Fail ho ya khaali ho to brand.js ki list use hoti hai.
// (Abhi navbar/home brand.js use karte hain, admin panel Step 8 mein isi service se categories manage karega.)
export async function getCategories() {
  if (!supabase) return CATEGORIES;
  const { data, error } = await supabase
    .from("categories")
    .select("slug, name, blurb, sort_order")
    .eq("is_active", true)
    .order("sort_order");
  if (error || !data?.length) return CATEGORIES;
  return data.map((c) => ({
    slug: c.slug,
    name: c.name,
    blurb: c.blurb ?? "",
    tone: CATEGORIES.find((x) => x.slug === c.slug)?.tone ?? ["#E8DCC8", "#C9AE82"],
  }));
}