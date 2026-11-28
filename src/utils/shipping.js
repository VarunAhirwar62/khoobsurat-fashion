// Ye sirf DISPLAY ke liye estimate hai. Final shipping/total server nikalta hai.
export function calculateShipping(subtotal, settings) {
  if (subtotal == null || !settings) return null;
  if (settings.freeShippingAbove != null && subtotal >= settings.freeShippingAbove) return 0;
  return settings.flatShippingCharge;
}

export function calculateTotals(subtotal, settings) {
  const shipping = calculateShipping(subtotal, settings);
  const total = subtotal == null ? null : subtotal + (shipping ?? 0);
  return { shipping, total };
}