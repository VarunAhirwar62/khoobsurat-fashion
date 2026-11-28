export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <section className="container-page flex justify-center py-12 sm:py-16">
      <div className="w-full max-w-md">
        <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-center text-3xl font-semibold">{title}</h1>
          {subtitle && <p className="mt-2 text-center text-sm text-brown-light">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <p className="mt-5 text-center text-sm text-brown-light">{footer}</p>}
      </div>
    </section>
  );
}