import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// NOTE: ye sirf screen chhupata hai. Asli authorization database ki RLS policies (is_admin()) karti hain.
export default function AdminRoute() {
  const { user, isAdmin, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return <section className="container-page py-24 text-center text-brown-light" role="status">Loading...</section>;
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!isAdmin) {
    return (
      <section className="container-page py-24 text-center">
        <h1 className="text-3xl font-semibold">Access denied</h1>
        <p className="mt-2 text-brown-light">You do not have permission to view this page.</p>
        <Link to="/" className="btn-primary mt-6">Back to Home</Link>
      </section>
    );
  }
  return <Outlet />;
}