import { SERVICES_DATA } from "../../utils/constants";

export const SITE_URL = new URL(
  import.meta.env.VITE_SITE_URL || "https://digitalsafaris.co.ke"
).origin;

const defaultDescription =
  "Explore stays, dining, transport and local experiences across Kenya with DigitalSafaris. Plan your journey and connect with trusted local providers.";
const defaultSiteDescription =
  "DigitalSafaris is Kenya's digital travel platform, bringing accommodation, dining, transport, and local experiences together in one place.";
const socialImage = new URL("/hero-bg.jpg", SITE_URL).toString();

const pageMetadata: Record<string, { title: string; description: string }> = {
  "/": {
    title: "DigitalSafaris | Digital Travel Platform in Kenya",
    description: defaultDescription,
  },
  "/about": {
    title: "About DigitalSafaris | Connecting African Travel",
    description:
      "Learn how DigitalSafaris connects travelers with trusted hospitality and travel businesses across Kenya.",
  },
  "/how-it-works": {
    title: "How DigitalSafaris Works | Travel and Hospitality in Kenya",
    description:
      "See how travelers discover services and how Kenyan businesses join the DigitalSafaris platform.",
  },
  "/services": {
    title: "Travel Services in Kenya | DigitalSafaris",
    description:
      "Explore accommodation, food, transport, and local experiences through DigitalSafaris.",
  },
  "/businesses": {
    title: "Become a DigitalSafaris Partner",
    description:
      "Grow your hotel, restaurant, transport, or experience business by joining DigitalSafaris.",
  },
  "/faq": {
    title: "DigitalSafaris FAQs",
    description:
      "Find answers about DigitalSafaris bookings, services, partner registration, and availability in Kenya.",
  },
  "/contact": {
    title: "Contact DigitalSafaris",
    description:
      "Contact the DigitalSafaris support team about travel services, bookings, or becoming a business partner.",
  },
  "/get-started": {
    title: "Get Started with DigitalSafaris",
    description:
      "Choose your path and start using the DigitalSafaris customer or partner platform.",
  },
  "/partner-registration": {
    title: "Register as a DigitalSafaris Partner",
    description:
      "Apply to join DigitalSafaris and connect your hospitality business with travelers across Kenya.",
  },
  "/partner-registration/confirmation": {
    title: "Registration Confirmed | DigitalSafaris",
    description:
      "Your DigitalSafaris partner registration has been received. We'll be in touch shortly.",
  },
  "/downloads": {
    title: "Download the DigitalSafaris App | Android and Windows",
    description:
      "Download the DigitalSafaris app for Android and Windows. Book stays, order food, and manage your hospitality business on the go.",
  },
  "/privacy-policy": {
    title: "Privacy Policy | DigitalSafaris",
    description:
      "Read the DigitalSafaris privacy policy and learn how personal information is handled.",
  },
  "/terms-of-service": {
    title: "Terms of Service | DigitalSafaris",
    description: "Read the DigitalSafaris terms of service.",
  },
};

const pageLabels: Record<string, string> = {
  about: "About",
  "how-it-works": "How It Works",
  services: "Services",
  businesses: "Businesses",
  faq: "FAQ",
  contact: "Contact",
  "get-started": "Get Started",
  "partner-registration": "Partner Registration",
  confirmation: "Confirmation",
  downloads: "Downloads",
  "privacy-policy": "Privacy Policy",
  "terms-of-service": "Terms of Service",
};

const serviceTitles: Record<string, string> = {
  accommodation: "Accommodation",
  food: "Food & Dining",
  transport: "Transport",
  experiences: "Local Experiences",
};

export const PRERENDERED_ROUTES = [
  "/",
  "/about",
  "/how-it-works",
  "/services",
  "/services/accommodation",
  "/services/food",
  "/services/transport",
  "/services/experiences",
  "/businesses",
  "/faq",
  "/contact",
  "/get-started",
  "/partner-registration",
  "/partner-registration/confirmation",
  "/downloads",
  "/privacy-policy",
  "/terms-of-service",
] as const;

export interface SEOData {
  title: string;
  description: string;
  siteName: string;
  canonicalUrl?: string;
  socialUrl: string;
  robots: "index, follow" | "noindex, follow";
  socialImage: string;
  structuredData?: Record<string, unknown>;
}

export function getSEOData(
  pathname: string,
  siteName = "Digital Safaris",
  siteDescription = defaultSiteDescription
): SEOData {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const pathSegments = normalizedPath.split("/").filter(Boolean);
  const serviceType =
    pathSegments.length === 2 && pathSegments[0] === "services"
      ? pathSegments[1]
      : undefined;
  const service = serviceType
    ? SERVICES_DATA.find((item) => item.id === serviceType)
    : undefined;
  const isNotFound = !service && !pageMetadata[normalizedPath];
  const metadata = service
    ? {
        title: `${serviceTitles[service.id] || service.badge} in Kenya | DigitalSafaris`,
        description: service.description,
      }
    : pageMetadata[normalizedPath] || {
        title: "Page Not Found | DigitalSafaris",
        description: defaultDescription,
      };
  const canonicalUrl = isNotFound
    ? undefined
    : new URL(normalizedPath, SITE_URL).toString();
  const socialUrl = canonicalUrl || new URL(normalizedPath, SITE_URL).toString();
  const organizationId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;
  const serviceId =
    service && canonicalUrl ? `${canonicalUrl}#service` : undefined;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: siteName,
      alternateName: "Digital Safaris",
      description: siteDescription,
      url: SITE_URL,
      logo: new URL("/logo.png", SITE_URL).toString(),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: siteName,
      alternateName: "Digital Safaris",
      url: SITE_URL,
      description: defaultDescription,
      inLanguage: "en-KE",
      publisher: { "@id": organizationId },
    },
  ];

  if (canonicalUrl && !isNotFound) {
    if (service && serviceId) {
      graph.push({
        "@type": "Service",
        "@id": serviceId,
        name: service.badge,
        description: service.description,
        url: canonicalUrl,
        areaServed: { "@type": "Country", name: "Kenya" },
        provider: { "@id": organizationId },
      });
    }

    graph.push({
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: metadata.title,
      description: metadata.description,
      inLanguage: "en-KE",
      isPartOf: { "@id": websiteId },
      mainEntity: serviceId
        ? { "@id": serviceId }
        : { "@id": organizationId },
    });

    if (pathSegments.length > 0) {
      graph.push({
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          ...pathSegments.map((segment, index) => ({
            "@type": "ListItem",
            position: index + 2,
            name:
              service && index === pathSegments.length - 1
                ? service.badge
                : pageLabels[segment] || segment,
            item: new URL(
              `/${pathSegments.slice(0, index + 1).join("/")}`,
              SITE_URL
            ).toString(),
          })),
        ],
      });
    }
  }

  return {
    ...metadata,
    siteName,
    canonicalUrl,
    socialUrl,
    robots:
      isNotFound || normalizedPath === "/partner-registration/confirmation"
        ? "noindex, follow"
        : "index, follow",
    socialImage,
    structuredData: isNotFound
      ? undefined
      : { "@context": "https://schema.org", "@graph": graph },
  };
}
