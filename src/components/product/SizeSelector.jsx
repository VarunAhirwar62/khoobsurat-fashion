export default function SizeSelector({ sizes, value, onChange }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">
        Size{value && <span className="ml-2 font-normal text-brown-light">{value}</span>}
      </p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select size">
        {sizes.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={value === s}
            onClick={() => onChange(s)}
            className={`h-10 min-w-[44px] rounded-md border px-3 text-sm transition ${
              value === s ? "border-brown bg-brown text-cream" : "border-beige-dark hover:border-brown"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}