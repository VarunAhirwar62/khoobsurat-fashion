// Supabase ke raw errors user ko nahi dikhate. Safe, generic messages dikhate hain.
export function friendlyAuthError(error) {
  const msg = (error?.message || "").toLowerCase();
  if (msg.includes("invalid login credentials")) return "Incorrect email or password.";
  if (msg.includes("email not confirmed")) return "Please confirm your email first. Check your inbox and spam folder.";
  if (error?.status === 429 || msg.includes("rate limit") || msg.includes("too many")) {
    return "Too many attempts. Please wait a few minutes and try again.";
  }
  if (msg.includes("password") && (msg.includes("weak") || msg.includes("short"))) {
    return "Please choose a stronger password.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network")) {
    return "Network problem. Please check your internet and try again.";
  }
  return "Something went wrong. Please try again.";
}