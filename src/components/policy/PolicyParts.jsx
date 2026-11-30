import { BRAND, FULL_ADDRESS } from "../../config/brand";
import { POLICY } from "../../config/policies";

export function Pending({ children = "to be confirmed by the shop" }) {
  return (
    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">{children}</span>
  );
}

export function Section({ title, children }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xl">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-brown-light">{children}</div>
    </section>
  );
}

export function List({ items }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export const days = (n) => `${n} day${n === 1 ? "" : "s"}`;

export function ContactBox() {
  const g = POLICY.grievance;
  return (
    <section className="mt-10 rounded-xl bg-white p-5 text-sm">
      <h2 className="mb-3 text-lg">Contact and grievances</h2>
      <p className="font-medium">{BRAND.name}</p>
      <p className="text-brown-light">{FULL_ADDRESS}</p>
      <ul className="mt-3 space-y-1">
        <li>
          Phone / WhatsApp:{" "}
          <a href={BRAND.telLink} className="text-gold underline">{BRAND.phoneDisplay}</a>
        </li>
        {POLICY.contactEmail && <li>Email: {POLICY.contactEmail}</li>}
        <li>
          Grievance contact: {g.name ?? <Pending />}
          {g.phone && <span> · {g.phone}</span>}
          {g.email && <span> · {g.email}</span>}
          {g.hours && <span> · {g.hours}</span>}
        </li>
      </ul>
      {(g.phone === null || g.email === null) && (
        <p className="mt-2 text-xs text-brown-light">Grievance contact details: <Pending /></p>
      )}
    </section>
  );
}