// UPI payment link (QR aur "Open UPI app" button dono isi se). amount na do to bina amount ka link banta hai.
export function buildUpiLink({ upiId, payeeName, amount, note }) {
  const parts = [`pa=${upiId}`, `pn=${encodeURIComponent(payeeName || "Khoobsurat Fashion")}`];
  if (amount != null) parts.push(`am=${Number(amount).toFixed(2)}`);
  parts.push("cu=INR");
  if (note) parts.push(`tn=${encodeURIComponent(note)}`);
  return `upi://pay?${parts.join("&")}`;
}