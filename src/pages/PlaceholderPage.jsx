import { Link } from "react-router-dom";
import { BRAND } from "../config/brand";

// Jo pages abhi nahi bane (cart, login, etc.) unke liye temporary page.
// Links kaam karte hain, aur har page apne step mein replace hoga.
export default function PlaceholderPage({ title, note }) {
  return (
    <section className="container-page py-24 text-center">
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-brown-light">
        {note || "This page is coming in an upcoming update."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Back to Home</Link>
        <a href={BRAND.whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-outline">
          Contact on WhatsApp
        </a>
      </div>
    </section>
  );
}