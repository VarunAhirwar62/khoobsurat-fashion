import { PAYMENT_METHODS } from "../../services/payments";

export default function PaymentOptions({ value, onChange, onlineEnabled = false }) {
  return (
    <fieldset>
      <legend className="sr-only">Payment method</legend>
      <div className="space-y-3">
        {PAYMENT_METHODS.map((m) => {
          const enabled = m.available && (m.id !== "online" || onlineEnabled);
          return (
            <label
              key={m.id}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                value === m.id ? "border-brown bg-white" : "border-beige-dark"
              } ${enabled ? "" : "cursor-not-allowed opacity-50"}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={m.id}
                checked={value === m.id}
                disabled={!enabled}
                onChange={() => onChange(m.id)}
                className="mt-1 accent-brown"
              />
              <span>
                <span className="block text-sm font-medium">{m.label}</span>
                <span className="block text-xs text-brown-light">{enabled ? m.description : "Coming soon"}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}