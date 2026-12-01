import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useCartTotals } from "../hooks/useCartTotals";
import { placeOrder } from "../services/orderService";
import { initiatePayment } from "../services/payments";
import { INDIAN_STATES } from "../config/checkout";
import { BRAND } from "../config/brand";
import { normalizePhone, validateCheckout } from "../utils/validators";
import FormField, { inputClass } from "../components/ui/FormField";
import OrderSummary from "../components/checkout/OrderSummary";
import PaymentOptions from "../components/checkout/PaymentOptions";
import { uuid } from "../utils/uuid";
const EMPTY = { name: "", email: "", phone: "", line1: "", line2: "", landmark: "", city: "", state: "", pincode: "", notes: "" };

export default function Checkout() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { clear } = useCart();
  const cart = useCartTotals();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [payment, setPayment] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  // Ek checkout attempt = ek key. Double click par duplicate order nahi banega.
  const idempotencyKey = useRef(uuid());

  // Logged-in customer ki details auto-fill (jo user ne pehle se type kiya wo nahi badalta)
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      name: f.name || profile?.full_name || "",
      email: f.email || user.email || "",
      phone: f.phone || profile?.phone || "",
    }));
  }, [user, profile]);

  const update = (e) => {
    let { name, value } = e.target;
    if (name === "pincode") value = value.replace(/\D/g, "").slice(0, 6);
    if (name === "phone") value = value.replace(/[^\d+\s-]/g, "").slice(0, 14);
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const blur = (e) => {
    const { name } = e.target;
    const found = validateCheckout(form);
    setErrors((p) => ({ ...p, [name]: found[name] }));
  };

  const field = (name, label, { required = false, hint, input = {} } = {}) => (
    <FormField id={name} label={label} error={errors[name]} hint={hint} required={required}>
      <input
        id={name}
        name={name}
        value={form[name]}
        onChange={update}
        onBlur={blur}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        className={inputClass(errors[name])}
        {...input}
      />
    </FormField>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const found = validateCheckout(form);
    setErrors(found);
    const firstKey = Object.keys(found)[0];
    if (firstKey) {
      document.getElementById(firstKey)?.focus();
      return;
    }
    if (cart.hasUnpriced || cart.missingProducts) {
      setServerError("Some items in your cart cannot be ordered online. Please check your cart.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        form,
        items: cart.items,
        paymentMethod: payment,
        idempotencyKey: idempotencyKey.current,
      });
      await initiatePayment(order, payment);

      const summary = { ...order, customerName: form.name.trim(), phone: normalizePhone(form.phone), city: form.city.trim() };
      sessionStorage.setItem("kf_last_order", JSON.stringify(summary));
      navigate("/order-success", { state: { order: summary }, replace: true });
      clear();
    } catch (err) {
      setServerError(err.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <section className="container-page py-24 text-center">
        <h1 className="text-3xl font-semibold">Your cart is empty</h1>
        <Link to="/products" className="btn-primary mt-6">Browse Products</Link>
      </section>
    );
  }

  const blocked = cart.loading || cart.hasUnpriced || cart.missingProducts;

  return (
    <section className="container-page py-8 sm:py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">Checkout</h1>

      {user ? (
        <p className="mt-2 text-sm text-brown-light">Logged in as {user.email}. This order will appear in your account.</p>
      ) : (
        <p className="mt-2 text-sm text-brown-light">
          Have an account?{" "}
          <Link to="/login" state={{ from: { pathname: "/checkout" } }} className="text-gold underline">Log in</Link>{" "}
          to track this order, or continue as a guest.
        </p>
      )}

      {cart.missingProducts && (
        <p role="alert" className="mt-5 rounded-lg bg-white p-4 text-sm text-red-700">
          Some items in your cart are no longer available. <Link to="/cart" className="underline">Review your cart</Link>.
        </p>
      )}
      {!cart.missingProducts && cart.hasUnpriced && !cart.loading && (
        <p role="alert" className="mt-5 rounded-lg bg-white p-4 text-sm text-red-700">
          Some items are "Price on enquiry" and cannot be ordered online yet.{" "}
          <a href={BRAND.whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">
            <MessageCircle size={14} /> Enquire on WhatsApp
          </a>
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <form id="checkout-form" onSubmit={handleSubmit} noValidate className="space-y-8">
          <div className="rounded-xl bg-white p-6">
            <h2 className="mb-4 text-xl">Contact Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{field("name", "Full name", { required: true, input: { autoComplete: "name" } })}</div>
              {field("email", "Email", { required: true, input: { type: "email", autoComplete: "email" } })}
              {field("phone", "Mobile number", {
                required: true,
                hint: "10-digit number, e.g. 98XXXXXXXX",
                input: { type: "tel", inputMode: "tel", autoComplete: "tel" },
              })}
            </div>
          </div>

          <div className="rounded-xl bg-white p-6">
            <h2 className="mb-4 text-xl">Shipping Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {field("line1", "Address line 1", { required: true, hint: "House no., building, street", input: { autoComplete: "address-line1" } })}
              </div>
              <div className="sm:col-span-2">
                {field("line2", "Address line 2 (optional)", { input: { autoComplete: "address-line2" } })}
              </div>
              <div className="sm:col-span-2">{field("landmark", "Landmark (optional)")}</div>
              {field("city", "City", { required: true, input: { autoComplete: "address-level2" } })}
              <FormField id="state" label="State" error={errors.state} required>
                <select
                  id="state"
                  name="state"
                  value={form.state}
                  onChange={update}
                  onBlur={blur}
                  aria-invalid={Boolean(errors.state)}
                  aria-describedby={errors.state ? "state-error" : undefined}
                  autoComplete="address-level1"
                  className={inputClass(errors.state)}
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </FormField>
              {field("pincode", "Pincode", {
                required: true,
                hint: "6-digit pincode",
                input: { inputMode: "numeric", maxLength: 6, autoComplete: "postal-code" },
              })}
            </div>
            <div className="mt-4">
              <FormField id="notes" label="Order notes (optional)" error={errors.notes}>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  value={form.notes}
                  onChange={update}
                  onBlur={blur}
                  maxLength={500}
                  className={inputClass(errors.notes)}
                />
              </FormField>
            </div>
          </div>

          <div className="rounded-xl bg-white p-6">
            <h2 className="mb-4 text-xl">Payment</h2>
                       <PaymentOptions
              value={payment}
              onChange={setPayment}
              onlineEnabled={Boolean(cart.settings?.onlinePaymentsEnabled)}
              upiEnabled={Boolean(cart.settings?.upiEnabled && cart.settings?.upiId)}
            />
          </div>
        </form>

        <aside className="h-fit lg:sticky lg:top-28">
          <OrderSummary
            items={cart.items}
            subtotal={cart.subtotal}
            shipping={cart.shipping}
            total={cart.total}
            loading={cart.loading}
          >
                        <p className="mt-4 text-xs text-brown-light">
              By placing this order you agree to our{" "}
              <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-gold underline">Terms</Link>,{" "}
              <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="text-gold underline">Privacy Policy</Link>,{" "}
              <Link to="/refund-policy" target="_blank" rel="noopener noreferrer" className="text-gold underline">Refund & Exchange Policy</Link> and{" "}
              <Link to="/shipping-policy" target="_blank" rel="noopener noreferrer" className="text-gold underline">Shipping Policy</Link>.
            </p>
            {serverError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>
            )}
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || blocked}
              className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
                            {submitting ? "Placing order..." : payment === "upi" ? "Place Order and Pay by UPI" : "Place Order (Cash on Delivery)"}
            </button>
          </OrderSummary>
        </aside>
      </div>
    </section>
  );
}