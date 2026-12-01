export const SITE = {
  name: "Khoobsurat Fashion",
  url: (import.meta.env.VITE_SITE_URL || "").replace(/\/$/, ""),
  defaultTitle: "Khoobsurat Fashion | Women's Fashion Store in Bhopal",
  defaultDescription:
    "Khoobsurat Fashion, Misrod, Bhopal: sarees, kurtis, women's suits, ethnic wear, party wear and traditional wear. Shop online or visit our store.",
  defaultImage: "/images/logo/og-image.jpg",
};

// About page ke liye owner ki kahani (owner se pooch kar 1-3 chhote paragraph). null = sirf basic jaankari.
export const ABOUT_STORY = null; // jaise ["Pehla paragraph...", "Doosra paragraph..."]