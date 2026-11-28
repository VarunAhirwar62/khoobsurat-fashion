import { Link } from "react-router-dom";
import ProductCard from "../product/ProductCard";
import SectionHeading from "../ui/SectionHeading";

export default function ProductSection({ eyebrow, title, subtitle, products, viewAllTo, bg = "" }) {
  return (
    <section className={`section-space ${bg}`}>
      <div className="container-page">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {viewAllTo && (
          <div className="mt-10 text-center">
            <Link to={viewAllTo} className="btn-outline">View All</Link>
          </div>
        )}
      </div>
    </section>
  );
}