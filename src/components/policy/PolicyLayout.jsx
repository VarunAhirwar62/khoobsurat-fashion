import Breadcrumbs from "../ui/Breadcrumbs";
import { POLICY, hasPending } from "../../config/policies";
import { ContactBox, Pending } from "./PolicyParts";

export default function PolicyLayout({ title, children }) {
  return (
    <section className="container-page max-w-3xl py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: title }]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mt-1 text-xs text-brown-light">
        Last updated: {POLICY.lastUpdated ?? <Pending>date to be added</Pending>}
      </p>

      {hasPending() && (
        <p role="status" className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          This page is a draft. Items marked "to be confirmed by the shop" are not final yet.
        </p>
      )}

      {children}
      <ContactBox />
    </section>
  );
}