// ONLINE PAYMENT KE LIYE ARCHITECTURE (abhi sirf COD chalu hai)
//
// Jab Razorpay (ya koi aur gateway) jodna ho:
//  1. Netlify Function: order ka total DATABASE se leke gateway order banata hai.
//     Gateway ki SECRET key sirf Netlify ke environment variables mein rahegi (browser mein kabhi nahi).
//  2. Browser gateway ka checkout kholta hai (sirf public key id use hoti hai).
//  3. Payment ke baad webhook / verify-function signature check karke
//     orders.payment_status = 'paid' aur payment_ref set karta hai (service-role key sirf function mein).
//  4. shop_settings.online_payments_enabled = true karne par create_order 'online' accept karega.
//
// Order table mein payment_method, payment_status, payment_ref columns pehle se hain.

export const PAYMENT_METHODS = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay in cash when your order is delivered.",
    available: true,
  },
  {
    id: "online",
    label: "Pay Online (UPI, Cards, Netbanking)",
    description: "Coming soon.",
    available: false, // gateway jodne par true karna
  },
];

export async function initiatePayment(order, method) {
  if (method === "cod") {
    return { status: "pending", requiresAction: false };
  }
  // Yahan gateway ka flow aayega (upar ke steps).
  throw new Error("Online payment is not available yet.");
}