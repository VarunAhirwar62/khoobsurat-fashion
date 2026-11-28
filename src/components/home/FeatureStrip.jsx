import { Link } from "react-router-dom";
import { Store, MessageCircle, CalendarCheck, Phone } from "lucide-react";
import { BRAND } from "../../config/brand";

const ITEMS = [
  { icon: Store, title: "Visit Our Store", text: "Misrod, Bhopal", to: "/store" },
  { icon: MessageCircle, title: "WhatsApp Enquiry", text: "Quick replies", href: BRAND.whatsappLink },
  { icon: CalendarCheck, title: "Book Appointment", text: "Personal styling visit", to: "/book-appointment" },
  { icon: Phone, title: "Call Us", text: BRAND.phoneDisplay, href: BRAND.telLink },
];

export default function FeatureStrip() {
  return (
    <section className="border-b border-beige bg-white">
      <div className="container-page grid grid-cols-2 gap-y-6 py-8 lg:grid-cols-4">
        {ITEMS.map(({ icon: Icon, title, text, to, href }) => {
          const content = (
            <div className="flex flex-col items-center gap-1 text-center sm:flex-row sm:gap-4 sm:text-left">
              <Icon size={26} className="text-gold" />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-brown-light">{text}</p>
              </div>
            </div>
          );
          return to ? (
            <Link key={title} to={to} className="flex justify-center transition hover:opacity-80">{content}</Link>
          ) : (
            <a key={title} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex justify-center transition hover:opacity-80">
              {content}
            </a>
          );
        })}
      </div>
    </section>
  );
}