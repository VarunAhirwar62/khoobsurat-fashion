import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Har naye page par scroll top par le jata hai
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}