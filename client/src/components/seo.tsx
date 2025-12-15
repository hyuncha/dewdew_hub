import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  ogImage?: string;
  ogType?: string;
  canonicalUrl?: string;
}

const DEFAULT_DESCRIPTION = "Discover our diverse portfolio of services across six specialized business models.";

export function SEO({ title, description, ogImage, ogType = "website", canonicalUrl }: SEOProps) {
  useEffect(() => {
    const siteName = "dewdew-hub";
    const fullTitle = title ? `${title} | ${siteName}` : siteName;
    const finalDescription = description || DEFAULT_DESCRIPTION;
    
    document.title = fullTitle;

    const setMetaTag = (name: string, content: string, property = false) => {
      const attr = property ? "property" : "name";
      let meta = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, name);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    const removeMetaTag = (name: string, property = false) => {
      const attr = property ? "property" : "name";
      const meta = document.querySelector(`meta[${attr}="${name}"]`);
      if (meta) {
        meta.remove();
      }
    };

    setMetaTag("description", finalDescription);
    setMetaTag("og:description", finalDescription, true);
    setMetaTag("twitter:description", finalDescription);

    setMetaTag("og:title", fullTitle, true);
    setMetaTag("twitter:title", fullTitle);
    setMetaTag("og:type", ogType, true);
    setMetaTag("twitter:card", "summary_large_image");

    if (ogImage) {
      setMetaTag("og:image", ogImage, true);
      setMetaTag("twitter:image", ogImage);
    } else {
      removeMetaTag("og:image", true);
      removeMetaTag("twitter:image");
    }

    const finalCanonical = canonicalUrl || window.location.origin + window.location.pathname;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = finalCanonical;
  }, [title, description, ogImage, ogType, canonicalUrl]);

  return null;
}
