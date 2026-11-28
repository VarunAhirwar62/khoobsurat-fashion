import { formatPrice } from "../../utils/pricing";

function Row({ label, value, strong = false }) {
  return (
    <div className={`flex justify-between ${strong ? "text-base font-semibold" : ""}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function OrderSummary({ items, subtotal, shipping, total, loading = false, showItems = true, children }) {
  const shippingText = loading ? "..." : shipping == null ? "Calculated at order" : shipping === 0 ? "Free" : formatPrice(shipping);

  return (
    <div className="rounded-xl bg-white p-6">
      <h2 className="text-xl">Order Summary</h2>

      {showItems && (
        <ul className="mt-4 divide-y divide-beige text-sm">
          {items.map((i) => (
            <li key={i.key} className="flex justify-between gap-3 py-3">
              <div>
                <p className="font-medium">{i.name}</p>
                <p className="text-xs text-brown-light">
                  {[i.size && `Size ${i.size}`, i.color, `Qty ${i.qty}`].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span>{i.price != null ? formatPrice(i.price * i.qty) : "On enquiry"}</span>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-4 space-y-2 border-t border-beige pt-4 text-sm">
        <Row label="Subtotal" value={subtotal != null ? formatPrice(subtotal) : "Price on enquiry"} />
        <Row label="Shipping" value={shippingText} />
        <div className="border-t border-beige pt-3">
          <Row label="Total" value={total != null ? formatPrice(total) : "Price on enquiry"} strong />
        </div>
      </dl>
      <p className="mt-3 text-xs text-brown-light">The final amount is confirmed by our system when you place the order.</p>

      {children}
    </div>
  );
}