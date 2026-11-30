import { Link } from "react-router-dom";
import { MapPin, Phone, MessageCircle } from "lucide-react";
import Logo from "../ui/Logo";
import { BRAND, CATEGORIES, FULL_ADDRESS, MAP_LINK } from "../../config/brand";

const HELP_LINKS = [
  { name: "About Us", to: "/about" },
  { name: "Contact Us", to: "/contact" },
  { name: "Book Appointment", to: "/book-appointment" },
  { name: "Store Location", to: "/store" },
  { name: "My Account", to: "/account" },
  { name: "Wishlist", to: "/wishlist" },
  { name: "Cart", to: "/cart" },
    { name: "Terms & Conditions", to: "/terms" },
  { name: "Privacy Policy", to: "/privacy" },
  { name: "Refund & Exchange", to: "/refund-policy" },
  { name: "Shipping Policy", to: "/shipping-policy" },
];

export default function Footer() {
  return (
    <footer className="bg-brown text-beige">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">
            {BRAND.name} is a women's fashion store in Misrod, Bhopal. Sarees, kurtis, suits, ethnic and
            party wear, chosen with care.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-lg text-cream">Shop</h3>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={`/category/${c.slug}`} className="transition hover:text-gold">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg text-cream">Help</h3>
          <ul className="space-y-2 text-sm">
            {HELP_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition hover:text-gold">{l.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg text-cream">Visit Us</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2">
              <MapPin size={18} className="mt-0.5 shrink-0 text-gold" />
              <a href={MAP_LINK} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                {FULL_ADDRESS}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={18} className="shrink-0 text-gold" />
              <a href={BRAND.telLink} className="hover:text-gold">{BRAND.phoneDisplay}</a>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle size={18} className="shrink-0 text-gold" />
              <a href={BRAND.whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <p>Misrod, Bhopal, Madhya Pradesh</p>
        </div>
      </div>
    </footer>
  );
}