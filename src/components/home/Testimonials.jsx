import { Quote } from "lucide-react";
import SectionHeading from "../ui/SectionHeading";
import DemoBadge from "../ui/DemoBadge";
import { DEMO_TESTIMONIALS } from "../../data/demoTestimonials";

export default function Testimonials() {
  return (
    <section className="section-space bg-white">
      <div className="container-page">
        <SectionHeading eyebrow="Reviews" title="What Our Customers Say" />
        <div className="-mt-6 mb-8 text-center">
          <DemoBadge>Sample reviews for design preview</DemoBadge>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {DEMO_TESTIMONIALS.map((t) => (
            <figure key={t.id} className="rounded-xl border border-beige bg-cream p-6">
              <Quote size={26} className="text-gold" />
              <blockquote className="mt-3 text-sm leading-relaxed text-brown-light">{t.text}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brown font-heading text-cream">
                  {t.name.charAt(0)}
                </span>
                <span className="text-sm">
                  <span className="block font-semibold">{t.name}</span>
                  <span className="text-xs text-brown-light">{t.place}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}