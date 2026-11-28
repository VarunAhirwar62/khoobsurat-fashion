// DEMO DATA: sirf development ke liye.
//
// PRICE RULE: SHOW_SAMPLE_PRICES = false rakho jab tak sirf design dekh rahe ho.
// Testing (sorting, discount) ke liye true karo, par site live karne se pehle false.
// Sample prices asli nahi hain. Real prices Supabase se aayengi.
export const SHOW_SAMPLE_PRICES = false;

// Apni photos lagane ke liye: images: ["/images/products/saree-1-a.jpg", "/images/products/saree-1-b.jpg"]
// (files public/images/products/ folder mein rakho). Khaali array = placeholder gallery.

const SIZES = ["S", "M", "L", "XL", "XXL"];
const C = {
  maroon: { name: "Maroon", hex: "#7B2D3B" },
  teal: { name: "Teal", hex: "#2F6F6B" },
  gold: { name: "Gold", hex: "#B08D57" },
  navy: { name: "Navy", hex: "#2B3A55" },
  rose: { name: "Rose", hex: "#C98B93" },
  olive: { name: "Olive", hex: "#6B6B3A" },
  ivory: { name: "Ivory", hex: "#EFE6D2" },
  black: { name: "Black", hex: "#2A2220" },
};

const base = [
  { id: "demo-1", name: "Embroidered Festive Saree", category: "sarees", isNew: true, isBestSeller: false, sizes: [], colors: [C.maroon, C.teal, C.gold], tone: ["#EAD7C3", "#B08D57"], samplePrice: 4200, sampleOriginal: 5000 },
  { id: "demo-2", name: "Border Work Saree", category: "sarees", isNew: false, isBestSeller: true, sizes: [], colors: [C.navy, C.rose], tone: ["#E6CDAE", "#8A6A4F"], samplePrice: 3100, sampleOriginal: null },
  { id: "demo-3", name: "Printed Cotton Kurti", category: "kurtis", isNew: true, isBestSeller: false, sizes: SIZES, colors: [C.teal, C.ivory, C.rose], tone: ["#E8DCC8", "#9C7A5B"], samplePrice: 900, sampleOriginal: 1200 },
  { id: "demo-4", name: "Anarkali-Style Kurti", category: "kurtis", isNew: false, isBestSeller: true, sizes: SIZES, colors: [C.maroon, C.olive], tone: ["#F0DFC8", "#6B5242"], samplePrice: 1500, sampleOriginal: null },
  { id: "demo-5", name: "Straight-Cut Suit Set", category: "womens-suits", isNew: true, isBestSeller: false, sizes: SIZES, colors: [C.navy, C.ivory], tone: ["#F1E4D2", "#8A6A4F"], samplePrice: 2200, sampleOriginal: 2600 },
  { id: "demo-6", name: "Palazzo Suit Set", category: "womens-suits", isNew: false, isBestSeller: false, sizes: SIZES, colors: [C.olive, C.rose, C.black], tone: ["#EBD9BE", "#7A5A3C"], samplePrice: 2000, sampleOriginal: null },
  { id: "demo-7", name: "Classic Ethnic Set", category: "ethnic-wear", isNew: false, isBestSeller: true, sizes: SIZES, colors: [C.gold, C.maroon], tone: ["#E3CFB4", "#6B5242"], samplePrice: 2800, sampleOriginal: 3200 },
  { id: "demo-8", name: "Embroidered Ethnic Jacket Set", category: "ethnic-wear", isNew: false, isBestSeller: false, sizes: SIZES, colors: [C.black, C.teal], tone: ["#E8D5BB", "#7A5A3C"], samplePrice: 3400, sampleOriginal: null },
  { id: "demo-9", name: "Evening Party Gown", category: "party-wear", isNew: true, isBestSeller: false, sizes: SIZES, colors: [C.black, C.maroon, C.navy], tone: ["#D9BE98", "#3B2A20"], samplePrice: 4800, sampleOriginal: 5600 },
  { id: "demo-10", name: "Sequin-Look Party Dress", category: "party-wear", isNew: false, isBestSeller: false, sizes: SIZES, colors: [C.gold, C.black], tone: ["#E0C9A4", "#5A4232"], samplePrice: 3900, sampleOriginal: null },
  { id: "demo-11", name: "Festive Traditional Outfit", category: "traditional-wear", isNew: false, isBestSeller: true, sizes: SIZES, colors: [C.maroon, C.gold], tone: ["#EBD9BE", "#7A5A3C"], samplePrice: 3600, sampleOriginal: 4200 },
  { id: "demo-12", name: "Heritage Lehenga Set", category: "traditional-wear", isNew: false, isBestSeller: false, sizes: SIZES, colors: [C.rose, C.teal], tone: ["#F0DFC8", "#8A6A4F"], samplePrice: 6500, sampleOriginal: null },
];

export const DEMO_PRODUCTS = base.map((p) => ({
  id: p.id,
  name: p.name,
  description:
    "Demo product for design preview. The real description will come from the admin panel once products are added.",
  category: p.category,
  price: SHOW_SAMPLE_PRICES ? p.samplePrice : null,
  originalPrice: SHOW_SAMPLE_PRICES ? p.sampleOriginal : null,
  images: [],
  sizes: p.sizes,
  colors: p.colors,
  isNew: p.isNew,
  isBestSeller: p.isBestSeller,
  isDemo: true,
  tone: p.tone,
}));