import { useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import Modal from "../ui/Modal";
import OrderStatusBadge from "../account/OrderStatusBadge";
import { updateOrder } from "../../services/adminService";
import { formatPrice } from "../../utils/pricing";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const PAYMENTS = ["pending", "paid", "failed", "refunded"];
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const methodLabel = (m) => ({ cod: "Cash on Delivery", upi: "UPI (manual)", online: "Online" }[m] ?? m);
export default function OrderDetailModal({ order, onClose, onUpdated }) {
  const [status, setStatus] = useState(order.status);
  const [payment, setPayment] = useState(order.paymentStatus);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const locked = order.status === "cancelled" || order.status === "delivered";
  const dirty = status !== order.status || payment !== order.paymentStatus;
  const a = order.address ?? {};
  const address = [a.line1, a.line2, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(", ");

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const result = await updateOrder(order.id, {
        status: status !== order.status ? status : null,
        paymentStatus: payment !== order.paymentStatus ? payment : null,
      });
      onUpdated({ ...order, status: result.status, paymentStatus: result.paymentStatus });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const selectClass = "w-full rounded-lg border border-beige-dark bg-white px-3 py-2 text-sm capitalize outline-none focus:border-gold disabled:opacity-60";

  return (
    <Modal open title={`Order ${order.orderNumber}`} onClose={onClose} wide>
      <div className="space-y-5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-brown-light">{dateFormat.format(new Date(order.createdAt))}</p>
          <OrderStatusBadge status={order.status} />
        </div>

        <section className="rounded-lg bg-white p-4">
          <h3 className="mb-2 font-heading text-base">Customer</h3>
          <p className="font-medium">{order.customerName}</p>
          <p className="text-brown-light">{order.customerEmail}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <a href={`tel:+91${order.customerPhone}`} className="inline-flex items-center gap-1.5 hover:text-gold"><Phone size={14} /> {order.customerPhone}</a>
            <a href={`https://wa.me/91${order.customerPhone}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-gold"><MessageCircle size={14} /> WhatsApp</a>
          </div>
          <p className="mt-3 text-brown-light">{address}</p>
          {order.notes && <p className="mt-2 rounded bg-cream p-2 text-xs">Note: {order.notes}</p>}
        </section>

        <section className="rounded-lg bg-white p-4">
          <h3 className="mb-2 font-heading text-base">Items</h3>
          <ul className="divide-y divide-beige">
            {order.items.map((i, n) => (
              <li key={n} className="flex justify-between gap-3 py-2">
                <div>
                  <p className="font-medium">{i.name}</p>
                  <p className="text-xs text-brown-light">{[i.size && `Size ${i.size}`, i.color, `${formatPrice(i.unitPrice)} x ${i.qty}`].filter(Boolean).join(" · ")}</p>
                </div>
                <span>{formatPrice(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-beige pt-3">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd></div>
            <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
                       <div className="flex justify-between text-xs text-brown-light"><dt>Payment method</dt><dd>{methodLabel(order.paymentMethod)}</dd></div>
            {order.paymentRef && (
              <div className="flex justify-between text-xs"><dt>UPI reference (UTR)</dt><dd className="font-semibold">{order.paymentRef}</dd></div>
            )}
          </dl>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="mb-1 block font-medium">Order status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={locked} className={selectClass}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {locked && <span className="mt-1 block text-xs text-brown-light">A {order.status} order cannot be changed.</span>}
          </label>
          <label>
            <span className="mb-1 block font-medium">Payment status</span>
            <select value={payment} onChange={(e) => setPayment(e.target.value)} className={selectClass}>
              {PAYMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <span className="mt-1 block text-xs text-brown-light">For COD, mark Paid after you receive the cash. For UPI, mark Paid only after the money shows in your bank or UPI app.</span>
          </label>
        </section>

        {status === "cancelled" && order.status !== "cancelled" && (
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            Cancelling cannot be undone. Stock for tracked items will be returned automatically.
          </p>
        )}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-outline px-5 py-2">Close</button>
          <button type="button" onClick={save} disabled={!dirty || saving} className="btn-primary px-5 py-2 disabled:opacity-50">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </Modal>
  );
}