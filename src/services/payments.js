// COD aur UPI chalu hain. Gateway (Razorpay etc.) baad mein "online" ke taur par judega:
// secret key sirf Netlify server-side, amount database se, webhook se payment_status = 'paid'.

export const PAYMENT_METHODS = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay in cash when your order is delivered.",
    available: true,
  },
  {
    id: "upi",
    label: "Pay by UPI (QR code)",
    description: "Scan a QR code or use any UPI app. Your order is confirmed after we verify the payment.",
    available: true, // asli switch: admin Settings mein UPI on/off
  },
  {
    id: "online",
    label: "Pay Online (Cards, Netbanking)",
    description: "Coming soon.",
    available: false, // gateway jodne par true
  },
];

export async function initiatePayment(order, method) {
  if (method === "cod" || method === "upi") {
    // UPI mein payment order success page par hoti hai (QR + UTR)
    return { status: "pending", requiresAction: method === "upi" };
  }
  throw new Error("Online payment is not available yet.");
}