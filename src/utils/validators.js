import { INDIAN_STATES } from "../config/checkout";

// Ye validation sirf user ko jaldi feedback dene ke liye hai.
// Asli validation server (create_order) par dobara hoti hai.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;
export const PINCODE_RE = /^[1-9]\d{5}$/;

export function normalizePhone(value) {
  let v = String(value ?? "").replace(/[\s-]/g, "");
  if (v.length > 10) v = v.replace(/^(\+91|91|0)/, "");
  return v;
}

export function validateCheckout(f) {
  const e = {};
  const name = f.name.trim();
  const email = f.email.trim();
  const line1 = f.line1.trim();
  const city = f.city.trim();

  if (name.length < 2 || name.length > 80) e.name = "Please enter your full name.";
  if (!EMAIL_RE.test(email) || email.length > 120) e.email = "Please enter a valid email address.";
  if (!PHONE_RE.test(normalizePhone(f.phone))) e.phone = "Please enter a valid 10-digit mobile number.";
  if (line1.length < 5 || line1.length > 120) e.line1 = "Please enter your house number and street.";
  if (f.line2.trim().length > 120) e.line2 = "Address line 2 is too long.";
  if (f.landmark.trim().length > 80) e.landmark = "Landmark is too long.";
  if (city.length < 2 || city.length > 60) e.city = "Please enter your city.";
  if (!INDIAN_STATES.includes(f.state)) e.state = "Please select your state.";
  if (!PINCODE_RE.test(f.pincode.trim())) e.pincode = "Please enter a valid 6-digit pincode.";
  if (f.notes.trim().length > 500) e.notes = "Notes can be up to 500 characters.";
  return e;
}