import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="container-page py-24 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-3">Yeh page nahi mila.</p>
      <Link to="/" className="mt-6 inline-block rounded bg-brown px-6 py-2 text-cream">
        Home par jao
      </Link>
    </section>
  );
}