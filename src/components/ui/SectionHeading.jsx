export default function SectionHeading({ eyebrow, title, subtitle, light = false, align = "center" }) {
  return (
    <div className={`mb-10 sm:mb-12 ${align === "center" ? "text-center" : ""}`}>
      {eyebrow && (
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.3em] text-gold">{eyebrow}</p>
      )}
      <h2 className={`text-3xl font-semibold sm:text-4xl ${light ? "text-cream" : "text-brown"}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mx-auto mt-3 max-w-xl text-sm sm:text-base ${light ? "text-beige" : "text-brown-light"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}