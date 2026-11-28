import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { BRAND } from "../../config/brand";
import { buildWhatsAppLink } from "../../utils/whatsapp";
import { buildBookingMessage, formatBookingDate } from "../../utils/booking";

export default function BookingSuccess({ data, onReset }) {
  const { form, bookingRef } = data;
  const link = buildWhatsAppLink(buildBookingMessage({ ...form, bookingRef }));

  return (
    <div className="rounded-xl bg-white p-6 text-center sm:p-8">
      <CheckCircle2 size={48} className="mx-auto text-green-700" />
      <h2 className="mt-3 text-2xl">Your request is ready</h2>
      <p className="mt-2 text-sm text-brown-light">
        Tap the button below to send your appointment request to {BRAND.name} on WhatsApp.
        Your appointment is <strong className="text-brown">confirmed only after we reply</strong> on WhatsApp or call you.
      </p>

      <dl className="mx-auto mt-5 max-w-sm space-y-2 rounded-lg bg-cream p-4 text-left text-sm">
        <div className="flex justify-between gap-3"><dt>Name</dt><dd className="text-right">{form.name.trim()}</dd></div>
        <div className="flex justify-between gap-3"><dt>Preferred date</dt><dd className="text-right">{formatBookingDate(form.date)}</dd></div>
        {bookingRef && (
          <div className="flex justify-between gap-3"><dt>Reference</dt><dd className="font-semibold">{bookingRef}</dd></div>
        )}
      </dl>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a href={link} target="_blank" rel="noopener noreferrer" className="btn-primary">
          <MessageCircle size={16} /> Send on WhatsApp
        </a>
        <a href={BRAND.telLink} className="btn-outline"><Phone size={16} /> Call Us</a>
      </div>

      <button type="button" onClick={onReset} className="mt-5 text-sm text-brown-light underline hover:text-gold">
        Make another request
      </button>
    </div>
  );
}