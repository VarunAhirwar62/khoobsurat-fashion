import { Link } from "react-router-dom";
import ImagePlaceholder from "../ui/ImagePlaceholder";
import SectionHeading from "../ui/SectionHeading";
import { CATEGORIES } from "../../config/brand";
import { CATEGORY_IMAGES } from "../../config/siteImages";

export default function CategoryGrid() {
  // New Arrivals ka apna alag section hai
  const items = CATEGORIES.filter((c) => c.slug !== "new-arrivals");

  return (
    <section className="section-space">
      <div className="container-page">
        <SectionHeading
          eyebrow="Collections"
          title="Shop by Category"
          subtitle="Find the perfect outfit for every occasion."
        />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {items.map((c) => (
            <Link
              key={c.slug}
              to={`/category/${c.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-xl"
            >
              <div className="h-full w-full transition duration-700 group-hover:scale-105">
                <ImagePlaceholder src={CATEGORY_IMAGES[c.slug]} alt={c.name} tone={c.tone} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-brown/80 via-brown/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-cream sm:p-6">
                <h3 className="text-xl sm:text-2xl">{c.name}</h3>
                <p className="text-xs text-beige sm:text-sm">{c.blurb}</p>
                <span className="mt-2 inline-block border-b border-gold text-xs uppercase tracking-widest text-gold">
                  Explore
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}