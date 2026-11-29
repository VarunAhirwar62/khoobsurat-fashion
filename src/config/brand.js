// Saari business details sirf yahin se aayengi. Kahin aur hardcode mat karna.

const PHONE_DISPLAY = "8085559720";
const PHONE_INTL = "918085559720";

export const BRAND = {
  name: "Khoobsurat Fashion",
  tagline: "Women's Fashion Store",
  phoneDisplay: PHONE_DISPLAY,
  telLink: "tel:+918085559720",
  whatsappLink: "https://wa.me/918085559720",
  whatsappNumber: PHONE_INTL,
  address: {
    line1: "Narmadapuram Rd, behind Niramay Hospital",
    line2: "near International Public School, Misrod",
    city: "Bhopal",
    state: "Madhya Pradesh",
    pincode: "462047",
    country: "India",
  },
};

export const FULL_ADDRESS = [
  BRAND.address.line1,
  BRAND.address.line2,
  `${BRAND.address.city}, ${BRAND.address.state} ${BRAND.address.pincode}`,
  BRAND.address.country,
].join(", ");
// Shop ki Google Maps listing (exact location, rating aur reviews yahin dikhte hain)
export const GOOGLE_PLACE_LINK = "https://share.google/j5xtk3SYoeTAAGqeG";

export const MAP_LINK =
  GOOGLE_PLACE_LINK || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(FULL_ADDRESS)}`;
// Coordinates invent nahi kiye: map aur directions address text se kaam karte hain.

export const DIRECTIONS_LINK = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(FULL_ADDRESS)}`;

// EXACT PIN ke liye (optional): Google Maps mein shop dhundo -> Share -> "Embed a map" ->
// HTML mein se sirf src="..." ke andar ka URL yahan paste karo.
const MAP_EMBED_OVERRIDE ="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.9593885116224!2d77.47892399999999!3d23.1469424!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x397c438ef13ef8d5%3A0xe1d9f6345af8635f!2sKhoobsurat%20Fashion!5e1!3m2!1sen!2sin!4v1795870690780!5m2!1sen!2sin";
 
export const MAP_EMBED_URL =
  MAP_EMBED_OVERRIDE || `https://www.google.com/maps?q=${encodeURIComponent(FULL_ADDRESS)}&output=embed`;

// Store timing: owner se confirm karke text daalo (jaise "Mon to Sun, 10 AM to 9 PM"). Abhi null = nahi dikhega.
export const STORE_HOURS = "Mon to Sun, 9:30 AM to 10 PM";

// Owner se asli rating aur reviews ki ginti lekar yahan daalo. Jab tak null hai, site par nahi dikhegi.
// Ye numbers khud update karne padenge (Google se apne aap nahi aate).
export const GOOGLE_RATING = { score:5.0, count: 59}; // jaise: { score: 4.5, count: 120 }
// tone = placeholder gradient colors (jab tak real photo na ho)
export const CATEGORIES = [
  { slug: "sarees", name: "Sarees", blurb: "Graceful drapes", tone: ["#EAD7C3", "#B08D57"] },
  { slug: "kurtis", name: "Kurtis", blurb: "Everyday elegance", tone: ["#E8DCC8", "#9C7A5B"] },
  { slug: "womens-suits", name: "Women's Suits", blurb: "Classic sets", tone: ["#F1E4D2", "#8A6A4F"] },
  { slug: "ethnic-wear", name: "Ethnic Wear", blurb: "Rooted in tradition", tone: ["#E3CFB4", "#6B5242"] },
  { slug: "party-wear", name: "Party Wear", blurb: "Made to shine", tone: ["#D9BE98", "#3B2A20"] },
  { slug: "traditional-wear", name: "Traditional Wear", blurb: "Festive heritage", tone: ["#EBD9BE", "#7A5A3C"] },
  { slug: "new-arrivals", name: "New Arrivals", blurb: "Just in", tone: ["#F3E8D8", "#B08D57"] },
];
// Admin panel se badli hui categories ko storefront mein laane ke liye (App.jsx isse use karta hai)
const NEW_ARRIVALS_CATEGORY = CATEGORIES.find((c) => c.slug === "new-arrivals");
export function setCategories(list) {
  const next = [...list.filter((c) => c.slug !== "new-arrivals"), NEW_ARRIVALS_CATEGORY];
  CATEGORIES.splice(0, CATEGORIES.length, ...next);
}