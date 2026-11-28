import { supabase, isSupabaseConfigured } from "../config/supabaseClient";
import { normalizePhone } from "../utils/validators";

export class BookingError extends Error {}

// Return: { bookingRef } agar save hui, null agar save nahi ho payi (tab bhi WhatsApp se request ja sakti hai).
// Throw: sirf tab jab server ne input galat bataya (safe message ke saath).
export async function createBooking({ name, phone, date, category, requirement }) {
  if (!isSupabaseConfigured) return null;

  const { data, error } = await supabase.rpc("create_booking", {
    p_name: name.trim(),
    p_phone: normalizePhone(phone),
    p_date: date,
    p_category: category || null,
    p_requirement: requirement.trim(),
  });

  if (error) {
    if (error.code === "P0001") throw new BookingError(error.message);
    return null;
  }
  return { bookingRef: data.booking_ref };
}