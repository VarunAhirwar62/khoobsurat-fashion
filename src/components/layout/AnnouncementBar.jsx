import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BRAND } from "../../config/brand";

const MESSAGES = [
  { text: "Visit our store in Misrod, Bhopal", to: "/store" },
  { text: `Call or WhatsApp: ${BRAND.phoneDisplay}`, href: BRAND.whatsappLink },
  { text: "Book a store appointment", to: "/book-appointment" },
];

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  // Mobile par messages ek-ek karke badalte hain
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % MESSAGES.length), 3500);
    return () => clearInterval(id);
  }, []);

  const renderItem = (m) =>
    m.to ? (
      <Link to={m.to} className="hover:text-gold">{m.text}</Link>
    ) : (
      <a href={m.href} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
        {m.text}
      </a>
    );

  return (
    <div className="bg-brown text-xs text-cream">
      <div className="container-page flex h-9 items-center justify-center sm:justify-between">
        <div className="sm:hidden">{renderItem(MESSAGES[index])}</div>
        <div className="hidden w-full items-center justify-between sm:flex">
          {MESSAGES.map((m) => (
            <span key={m.text}>{renderItem(m)}</span>
          ))}
        </div>
      </div>
    </div>
  );
}