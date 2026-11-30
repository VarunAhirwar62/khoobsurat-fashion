import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Copy, MessageCircle, Smartphone } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useShopSettings } from "../hooks/useShopSettings";
import { submitUpiReference } from "../services/orderService";
import { formatPrice } from "../utils/pricing";
import { buildUpiLink } from "../utils/upi";
import { buildWhatsAppLink } from "../utils/whatsapp";
import { BRAND } from "../config/brand";

const STORAGE_KEY = "kf_last_order";

function loadSavedOrder() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function UpiPayment({ order, onSubmitted }) {
  const { settings, loading } = useShopSettings();
  const [reference, setReference] = useState(order.paymentRef ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  if (loading) return <div className="mt-8 h-64 animate-pulse rounded-xl bg-beige" />;

  if (!settings?.upiId) {
    return (
      <p className="mt-8 rounded-xl bg-white p-6 text-sm text-brown-light">
        UPI details are not available right now. Please contact us on WhatsApp to complete your payment.
      </p>
    );
  }

  const link = buildUpiLink({
    upiId: settings.upiId,
    payeeName: settings.upiPayeeName,
    amount: order.total,
    note: `Order ${order.orderNumber}`,
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(settings.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* copy na ho to user manually likh le */
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[A-Za-z0-9]{8,30}$/.test(reference.trim())) {
      setError("Enter the UPI reference / UTR number (letters and numbers only).");
      return;
    }
    setSaving(true);
    try {
      await submitUpiReference(order.orderId, reference);
      onSubmitted(reference.trim());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const whatsapp = buildWhatsAppLink(
    `Hello Khoobsurat Fashion, I have paid ${formatPrice(order.total)} by UPI for order ${order.orderNumber}.` +
      (order.paymentRef ? ` UPI reference: ${order.paymentRef}.` : "") +
      " I am attaching the payment screenshot."
  );

  return (
    <section className="mt-8 rounded-xl bg-white p-6 text-left" aria-labelledby="upi-title">
      <h2 id="upi-title" className="text-xl">Pay {formatPrice(order.total)} by UPI</h2>
      <p className="mt-1 text-sm text-brown-light">
        Your order is confirmed only after we receive and verify this payment.
      </p>

      <div className="mt-5 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="mx-auto rounded-xl border border-beige bg-white p-3">
          <QRCodeSVG value={link} size={200} level="M" marginSize={1} title="UPI payment QR code" />
        </div>

        <div className="space-y-4 text-sm">
          <ol className="list-decimal space-y-1 pl-5 text-brown-light">
            <li>Scan the QR with any UPI app{" "}<span className="lg:hidden">or tap the button below</span>.</li>
            <li>Check the amount is exactly {formatPrice(order.total)} and pay.</li>
            <li>Enter the UPI reference (UTR) number below.</li>
          </ol>

          <a href={link} className="btn-primary w-full lg:hidden"><Smartphone size={16} /> Open UPI app</a>

          <div className="rounded-lg bg-cream p-3">
            <p className="text-xs text-brown-light">Or pay manually to this UPI ID</p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="break-all font-semibold">{settings.upiId}</span>
              <button type="button" onClick={copy} className="inline-flex shrink-0 items-center gap-1 text-gold underline">
                <Copy size={14} /> {copied ? "Copied" : "Copy"}
              </button>
            </div>
            {settings.upiPayeeName && <p className="mt-1 text-xs text-brown-light">Name: {settings.upiPayeeName}</p>}
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-beige pt-5">
        {order.paymentRef ? (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            Thank you! We received your reference <strong>{order.paymentRef}</strong>. We will confirm your order once the payment is verified.
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <label htmlFor="utr" className="mb-1.5 block text-sm font-medium">UPI reference / UTR number</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="utr"
                value={reference}
                onChange={(e) => (setReference(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 30)), setError(""))}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "utr-error" : "utr-hint"}
                placeholder="e.g. 123456789012"
                className={`w-full rounded-lg border bg-white px-4 py-2.5 text-sm outline-none focus:border-gold ${error ? "border-red-600" : "border-beige-dark"}`}
              />
              <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
                {saving ? "Saving..." : "Submit"}
              </button>
            </div>
            <p id="utr-hint" className="mt-1 text-xs text-brown-light">You will find it in your UPI app's payment details, after paying.</p>
            {error && <p id="utr-error" role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
          </form>
        )}

        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4 w-full sm:w-auto">
          <MessageCircle size={16} /> Send payment screenshot on WhatsApp
        </a>
      </div>
    </section>
  );
}

export default function OrderSuccess() {
  const location = useLocation();
  const [order, setOrder] = useState(() => location.state?.order ?? loadSavedOrder());

  if (!order) {
    return (
      <section className="container-page py-24 text-center">
        <h1 className="text-3xl font-semibold">No recent order found</h1>
        <Link to="/" className="btn-primary mt-6">Back to Home</Link>
      </section>
    );
  }

  const isUpi = order.paymentMethod === "upi";

  const handleSubmitted = (reference) => {
    const next = { ...order, paymentRef: reference };
    setOrder(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const whatsappLink = buildWhatsAppLink(
    `Hello Khoobsurat Fashion, I have placed order ${order.orderNumber}. Name: ${order.customerName}.`
  );

  return (
    <section className="container-page max-w-2xl py-16 text-center">
      <CheckCircle2 size={56} className="mx-auto text-green-700" />
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Thank you, {order.customerName.split(" ")[0]}!</h1>
      <p className="mt-2 text-brown-light">
        {isUpi ? "Your order is placed. Please complete the UPI payment below." : "Your order has been placed successfully."}
      </p>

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
            <dd>
              {order.paymentMethod === "cod" && "Cash on Delivery (pay at delivery)"}
              {isUpi && "UPI (awaiting verification)"}
              {order.paymentMethod === "online" && "Online payment"}
            </dd>
          </div>
        </dl>
        {order.paymentMethod === "cod" && (
          <p className="mt-4 text-xs text-brown-light">Please keep {formatPrice(order.total)} ready when your order arrives.</p>
        )}
        <p className="mt-2 text-xs text-brown-light">Please save your order number. We may call you on {order.phone} to confirm.</p>
      </div>

      {isUpi && <UpiPayment order={order} onSubmitted={handleSubmitted} />}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {!isUpi && (
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <MessageCircle size={16} /> Share order on WhatsApp
          </a>
        )}
        <Link to="/products" className="btn-outline">Continue Shopping</Link>
      </div>
      <p className="mt-6 text-xs text-brown-light">Questions? Call us on {BRAND.phoneDisplay}.</p>
    </section>
  );
}