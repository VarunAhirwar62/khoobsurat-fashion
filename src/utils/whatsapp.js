import { BRAND } from "../config/brand";

// Kisi bhi message se WhatsApp link banata hai.
export function buildWhatsAppLink(message = "") {
  const base = `https://wa.me/${BRAND.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}