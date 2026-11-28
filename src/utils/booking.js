import { CATEGORIES } from "../config/brand";
import { normalizePhone } from "./validators";

const PHONE_RE = /^[6-9]\d{9}$/;

// Device ki local date se YYYY-MM-DD
export function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDateRange(days = 60) {
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + days);
  return { min: toISODate(start), max: toISODate(end) };
}

export function formatBookingDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(
    new Date(y, m - 1, d)
  );
}

// Sirf jaldi feedback ke liye. Asli validation server (create_booking) par dobara hoti hai.
export function validateBooking(f, { min, max }) {
  const e = {};
  const name = f.name.trim();
  const req = f.requirement.trim();
  if (name.length < 2 || name.length > 80) e.name = "Please enter your full name.";
  if (!PHONE_RE.test(normalizePhone(f.phone))) e.phone = "Please enter a valid 10-digit mobile number.";
  if (!f.date) e.date = "Please choose a preferred date.";
  else if (f.date < min || f.date > max) e.date = "Please choose a date within the next 60 days.";
  if (req.length < 5 || req.length > 500) e.requirement = "Please tell us what you are looking for (5 to 500 characters).";
  return e;
}

export function buildBookingMessage({ name, phone, date, category, requirement, bookingRef }) {
  const categoryName = CATEGORIES.find((c) => c.slug === category)?.name;
  const lines = [
    "Hello Khoobsurat Fashion,",
    "I would like to book a store appointment.",
    "",
    `Name: ${name.trim()}`,
    `Mobile: ${normalizePhone(phone)}`,
    `Preferred date: ${formatBookingDate(date)}`,
    categoryName ? `Interested in: ${categoryName}` : null,
    `Requirement: ${requirement.trim()}`,
    bookingRef ? `Booking ref: ${bookingRef}` : null,
  ];
  return lines.filter((l) => l !== null).join("\n");
}