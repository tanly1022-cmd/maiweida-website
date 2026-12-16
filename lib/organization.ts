import { absoluteUrl, site } from "./site";

/** Describe the same supplier identity shown in About and the site footer. */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${absoluteUrl("/")}#organization`,
    name: site.name,
    legalName: site.company,
    url: absoluteUrl("/"),
    email: site.email,
    address: site.address,
    description: "China-based cutting tool supplier working with partner workshops in Zhuzhou.",
    sameAs: [
      "https://www.facebook.com/Maiweida/",
      "https://www.linkedin.com/company/maivida-cutting-tools-co-ltd/",
      "https://vk.ru/maivida",
      "https://t.me/Maivida_Tools",
    ],
  };
}
