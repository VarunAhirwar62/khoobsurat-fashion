import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { formatPrice } from "../utils/pricing";
import { buildWhatsAppLink } from "../utils/whatsapp";
import { BRAND } from "../config/brand";

function loadSavedOrder() {
  try {
    const raw = sessionStorage.getItem("kf_last_order");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order ?? loadSavedOrder();

  if (!order) {
    return (
      <section className="container-page py-24 text-center">
        <h1 className="text-3xl font-semibold">No recent order found</h1>
        <Link to="/" className="btn-primary mt-6">Back to Home</Link>
      </section>
    );
  }

  const whatsappLink = buildWhatsAppLink(
    `Hello Khoobsurat Fashion, I have placed order ${order.orderNumber}. Name: ${order.customerName}.`
  );

  return (
    <section className="container-page max-w-2xl py-16 text-center">
      <CheckCircle2 size={56} className="mx-auto text-green-700" />
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Thank you, {order.customerName.split(" ")[0]}!</h1>
      <p className="mt-2 text-brown-light">Your order has been placed successfully.</p>

      <div className="mt-8 rounded-xl bg-white p-6 text-left text-sm">
        <dl className="space-y-3">
          <div className="flex justify-between"><dt>Order number</dt><dd className="font-semibold">{order.orderNumber}</dd></div>
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd></div>
          <div className="flex justify-between border-t border-beige pt-3 text-base font-semibold">
            <dt>Total</dt><dd>{formatPrice(order.total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Payment</dt>
            <dd>{order.paymentMethod === "cod" ? "Cash on Delivery (pay at delivery)" : "Online payment"}</dd>
          </div>
        </dl>
        {order.paymentMethod === "cod" && (
          <p className="mt-4 text-xs text-brown-light">Please keep {formatPrice(order.total)} ready when your order arrives.</p>
        )}
        <p className="mt-2 text-xs text-brown-light">Please save your order number. We may call you on {order.phone} to confirm.</p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
          <MessageCircle size={16} /> Share order on WhatsApp
        </a>
        <Link to="/products" className="btn-outline">Continue Shopping</Link>
      </div>
      <p className="mt-6 text-xs text-brown-light">Questions? Call us on {BRAND.phoneDisplay}.</p>
    </section>
  );
}