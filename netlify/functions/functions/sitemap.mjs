// /sitemap.xml: static pages + Supabase se live categories aur products (demo products nahi)
const STATIC = ["/", "/products", "/category/new-arrivals", "/about", "/store", "/contact", "/book-appointment", "/terms", "/privacy", "/refund-policy", "/shipping-policy"];

async function rest(path) {
  const base = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY; // public key
  if (!base || !key) return [];
  try {
    const res = await fetch(`${base}/rest/v1/${path}`, { headers: { apikey: key } });
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async () => {
  const site = (process.env.VITE_SITE_URL || "").replace(/\/$/, "");
  const [products, categories] = await Promise.all([
    rest("products?select=id,created_at&is_active=eq.true&is_demo=eq.false&order=created_at.desc&limit=5000"),
    rest("categories?select=slug&is_active=eq.true"),
  ]);

  const urls = [
    ...STATIC.map((p) => ({ loc: p })),
    ...categories.map((c) => ({ loc: `/category/${c.slug}` })),
    ...products.map((p) => ({ loc: `/product/${p.id}`, lastmod: (p.created_at || "").slice(0, 10) })),
  ];

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map((u) => `  <url><loc>${esc(site + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`)
      .join("\n") +
    `\n</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
};