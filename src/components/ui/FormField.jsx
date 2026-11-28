export const inputClass = (hasError) =>
  `w-full rounded-lg border bg-white px-4 py-2.5 text-sm outline-none transition focus:border-gold ${
    hasError ? "border-red-600" : "border-beige-dark"
  }`;

export default function FormField({ id, label, error, hint, required = false, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-brown-light">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}