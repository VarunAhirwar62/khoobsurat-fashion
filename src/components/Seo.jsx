import { useEffect } from "react";
import { SITE } from "../config/site";

function upsert(tag, attr, value, attrs) {
  let el = document.head.querySelector(`${tag}[${attr}="${value}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(attr, value);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
}

const absolute = (url) => (!url ? null : /^https?:\/\//.test(url) ? url : `${SITE.url}${url}`);

// Har page ka title, description, canonical, social preview. Private pages par noindex.
export default function Seo({ title, description, image, noindex = false, jsonLd }) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE.name}` : SITE.defaultTitle;
    const desc = (description || SITE.defaultDescription).slice(0, 160);
    const img = absolute(image || SITE.defaultImage);
    const url = SITE.url ? `${SITE.url}${window.location.pathname}` : null;

    document.title = fullTitle;
    upsert("meta", "name", "description", { content: desc });
    upsert("meta", "name", "robots", { content: noindex ? "noindex, nofollow" : "index, follow" });
    upsert("meta", "property", "og:title", { content: fullTitle });
    upsert("meta", "property", "og:description", { content: desc });
    if (img) upsert("meta", "property", "og:image", { content: img });
    if (url) {
      upsert("link", "rel", "canonical", { href: url });
      upsert("meta", "property", "og:url", { content: url });
    }

    let script;
    if (ld) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = ld;
      document.head.appendChild(script);
    }
    return () => script?.remove();
  }, [title, description, image, noindex, ld]);

  return null;
}