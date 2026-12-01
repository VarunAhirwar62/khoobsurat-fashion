import { MessageCircle } from "lucide-react";
import { formatPrice } from "../../utils/pricing";
import { buildWhatsAppLink } from "../../utils/whatsapp";
import OrderStatusBadge from "./OrderStatusBadge";
import { Link } from "react-router-dom";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function OrderCard({ order }) {
  const a = order.address ?? {};
  const address = [a.line1, a.line2, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(", ");
  const help = buildWhatsAppLink(`Hello Khoobsurat Fashion, I have a question about my order ${order.orderNumber}.`);

  return (
    <article className="rounded-xl bg-white p-5 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-heading text-lg">{order.orderNumber}</h3>
          <p className="text-xs text-brown-light">{dateFormat.format(new Date(order.createdAt))}</p>
                     {order.status === "delivered" && i.productId && (
                <Link to={`/product/${i.productId}#reviews`} className="text-xs text-gold underline">Rate and review</Link>
              )} </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <ul className="mt-4 divide-y divide-beige text-sm">
        {order.items.map((i, n) => (
          <li key={n} className="flex justify-between gap-3 py-2.5">
            <div>
              <p className="font-medium">{i.name}</p>
              <p className="text-xs text-brown-light">
                {[i.size && `Size ${i.size}`, i.color, `Qty ${i.qty}`].filter(Boolean).join(" · ")}
              </p>
            </div>
            <span>{formatPrice(i.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <dl className="mt-3 space-y-1 border-t border-beige pt-3 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd></div>
        <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        <div className="flex justify-between text-xs text-brown-light">
          <dt>Payment</dt>
          <dd>
            {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online"} · <span className="capitalize">{order.paymentStatus}</span>
          </dd>
        </div>
      </dl>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-gold">Delivery address</summary>
        <p className="mt-2 text-brown-light">{address}</p>
      </details>

      <a href={help} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:text-gold hover:underline">
        <MessageCircle size={15} /> Ask about this order
      </a>
    </article>
  );
}