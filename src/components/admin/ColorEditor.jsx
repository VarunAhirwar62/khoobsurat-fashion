import { useState } from "react";
import { Trash2 } from "lucide-react";

export default function ColorEditor({ colors, onChange }) {
  const [name, setName] = useState("");
  const [hex, setHex] = useState("#B08D57");

  const add = () => {
    const n = name.trim();
    if (!n || n.length > 40 || colors.length >= 12 || colors.some((c) => c.name.toLowerCase() === n.toLowerCase())) return;
    onChange([...colors, { name: n, hex }]);
    setName("");
  };

  return (
    <div>
      {colors.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {colors.map((c) => (
            <li key={c.name} className="flex items-center gap-2 rounded-full border border-beige-dark bg-white py-1 pl-2 pr-1 text-sm">
              <span className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: c.hex }} />
              {c.name}
              <button type="button" onClick={() => onChange(colors.filter((x) => x.name !== c.name))} aria-label={`Remove ${c.name}`} className="p-1 text-brown-light hover:text-red-700">
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} aria-label="Pick a color" className="h-10 w-12 cursor-pointer rounded border border-beige-dark bg-white p-1" />
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Color name (e.g. Maroon)"
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          className="w-full max-w-xs rounded-lg border border-beige-dark bg-white px-3 py-2 text-sm outline-none focus:border-gold" />
        <button type="button" onClick={add} className="btn-outline px-4 py-2">Add color</button>
      </div>
    </div>
  );
}