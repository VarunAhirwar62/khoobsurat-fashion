import { PAYMENT_METHODS } from "../../services/payments";

export default function PaymentOptions({ value, onChange, onlineEnabled = false, upiEnabled = false }) {
  const isEnabled = (m) => {
    if (m.id === "cod") return true;
    if (m.id === "upi") return upiEnabled;
    return m.available && onlineEnabled;
  };

  // UPI band ho ya online gateway nahi hai to wo option dikhate hi nahi
  const methods = PAYMENT_METHODS.filter((m) => m.id === "cod" || isEnabled(m));

  return (
    <fieldset>
      <legend className="sr-only">Payment method</legend>
      <div className="space-y-3">
        {methods.map((m) => (
          <label
            key={m.id}
            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
              value === m.id ? "border-brown bg-white" : "border-beige-dark"
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={m.id}
              checked={value === m.id}
              onChange={() => onChange(m.id)}
              className="mt-1 accent-brown"
            />
            <span>
              <span className="block text-sm font-medium">{m.label}</span>
              <span className="block text-xs text-brown-light">{m.description}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}