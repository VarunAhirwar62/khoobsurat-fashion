export default function ColorSelector({ colors, value, onChange }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">
        Color{value && <span className="ml-2 font-normal text-brown-light">{value}</span>}
      </p>
      <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Select color">
        {colors.map((c) => (
          <button
            key={c.name}
            type="button"
            role="radio"
            aria-checked={value === c.name}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.name)}
            className={`h-9 w-9 rounded-full border-2 p-0.5 transition ${
              value === c.name ? "border-gold" : "border-transparent hover:border-beige-dark"
            }`}
          >
            <span className="block h-full w-full rounded-full border border-black/10" style={{ backgroundColor: c.hex }} />
          </button>
        ))}
      </div>
    </div>
  );
}