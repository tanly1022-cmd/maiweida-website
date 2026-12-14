import { absoluteUrl } from "./site";

export type BreadcrumbItem = { label: string; href?: string };

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  if (!items.length) return undefined;
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [{ label: "Home", href: "/" }, ...items].map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.label,
      ...(item.href ? { item: absoluteUrl(item.href) } : {}),
    })),
  };
}
