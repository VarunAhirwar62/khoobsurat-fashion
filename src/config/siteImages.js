// Site ke banner aur category photos. Files public/images/ folder mein rakho.
// Jo file abhi nahi hai wahan gradient placeholder dikhta rahega (app crash nahi hota).
// Text yahin se badalta hai. Koi offer ya discount ka claim mat likhna jab tak shop wala confirm na kare.

export const HERO_SLIDES = [
  {
    id: "sarees",
    image: "/images/hero/hero-1.jpg",
    focus: "75% center", // photo ka kaun sa hissa dikhe (phone par crop ke liye)
    tone: ["#8A6A4F", "#3B2A20"],
    eyebrow: "Sarees",
    title: "Graceful sarees for every occasion",
    text: "Drapes that make every celebration feel special.",
    cta: { label: "Shop Sarees", to: "/category/sarees" },
  },
  {
    id: "everyday",
    image: "/images/hero/hero-2.jpg",
    focus: "75% center",
    tone: ["#9C7A5B", "#4A3427"],
    eyebrow: "Kurtis and Suits",
    title: "Everyday elegance, effortlessly",
    text: "Comfortable, stylish kurtis and suit sets for your daily wardrobe.",
    cta: { label: "Shop Kurtis", to: "/category/kurtis" },
  },
  {
    id: "festive",
    image: "/images/hero/hero-3.jpg",
    focus: "75% center",
    tone: ["#7A5A3C", "#2E1F17"],
    eyebrow: "Party and Festive",
    title: "Dressed to shine",
    text: "Party wear and traditional outfits for your special moments.",
    cta: { label: "Shop Party Wear", to: "/category/party-wear" },
  },
];

export const CATEGORY_IMAGES = {
  sarees: "/images/categories/sarees.jpg",
  kurtis: "/images/categories/kurtis.jpg",
  "womens-suits": "/images/categories/womens-suits.jpg",
  "ethnic-wear": "/images/categories/ethnic-wear.jpg",
  "party-wear": "/images/categories/party-wear.jpg",
  "traditional-wear": "/images/categories/traditional-wear.jpg",
};

export const PROMO_IMAGE = "/images/promo/appointment.jpg";