import React, { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useSiteConfig } from "../../context/SiteConfigContext";
import { getSEOData } from "./metadata";

const setMeta = (name: string, content: string, attribute = "name") => {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
};

const setLink = (rel: string, href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.rel = rel;
    document.head.appendChild(element);
  }
  element.href = href;
};

const removeLink = (rel: string) => {
  document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)?.remove();
};

export const SEO: React.FC = () => {
  const { pathname } = useLocation();
  const config = useSiteConfig();
  const siteName = config?.site_name || "DigitalSafaris";
  const siteDescription = config?.site_description || undefined;
  const seo = useMemo(
    () => getSEOData(pathname, siteName, siteDescription),
    [pathname, siteDescription, siteName]
  );

  useEffect(() => {
    document.title = seo.title;
    setMeta("description", seo.description);
    setMeta("robots", seo.robots);
    setMeta("og:title", seo.title, "property");
    setMeta("og:description", seo.description, "property");
    setMeta("og:type", "website", "property");
    setMeta("og:url", seo.socialUrl, "property");
    setMeta("og:site_name", siteName, "property");
    setMeta("og:locale", "en_KE", "property");
    setMeta("og:image", seo.socialImage, "property");
    setMeta("og:image:alt", `${siteName} travel experiences in Kenya`, "property");
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", seo.title);
    setMeta("twitter:description", seo.description);
    setMeta("twitter:image", seo.socialImage);
    if (seo.canonicalUrl) {
      setLink("canonical", seo.canonicalUrl);
    } else {
      removeLink("canonical");
    }

    let script = document.head.querySelector<HTMLScriptElement>('script[data-seo="structured-data"]');
    if (seo.structuredData && !script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.seo = "structured-data";
      document.head.appendChild(script);
    }
    if (seo.structuredData && script) {
      script.textContent = JSON.stringify(seo.structuredData);
    } else {
      script?.remove();
    }
  }, [pathname, seo, siteName]);

  return null;
};