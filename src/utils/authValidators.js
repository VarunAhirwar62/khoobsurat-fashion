import { normalizePhone } from "./validators";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;

export function validatePassword(p) {
  if (p.length < 8) return "Password must be at least 8 characters.";
  if (p.length > 72) return "Password is too long.";
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return "Password must include a letter and a number.";
  return null;
}

export function validateLogin(f) {
  const e = {};
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!f.password) e.password = "Please enter your password.";
  return e;
}

export function validateRegister(f) {
  const e = {};
  const name = f.fullName.trim();
  if (name.length < 2 || name.length > 80) e.fullName = "Please enter your full name.";
  if (!EMAIL_RE.test(f.email.trim()) || f.email.trim().length > 120) e.email = "Please enter a valid email address.";
  if (f.phone.trim() && !PHONE_RE.test(normalizePhone(f.phone))) e.phone = "Please enter a valid 10-digit mobile number.";
  const pwError = validatePassword(f.password);
  if (pwError) e.password = pwError;
  if (f.confirm !== f.password) e.confirm = "Passwords do not match.";
  return e;
}

export function validateProfile(f) {
  const e = {};
  const name = f.fullName.trim();
  if (name.length < 2 || name.length > 80) e.fullName = "Please enter your full name.";
  if (f.phone.trim() && !PHONE_RE.test(normalizePhone(f.phone))) e.phone = "Please enter a valid 10-digit mobile number.";
  return e;
}