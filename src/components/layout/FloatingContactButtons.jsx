import { Phone, MessageCircle } from "lucide-react";
import { BRAND } from "../../config/brand";

export default function FloatingContactButtons() {
  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-3">
      <a
        href={BRAND.whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-white shadow-lg transition hover:scale-110"
      >
        <MessageCircle size={22} />
      </a>
      <a
        href={BRAND.telLink}
        aria-label="Call Khoobsurat Fashion"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-brown text-cream shadow-lg transition hover:scale-110"
      >
        <Phone size={20} />
      </a>
    </div>
  );
}