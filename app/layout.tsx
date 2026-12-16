import type { Metadata } from "next";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";

import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { EnquiryAttribution } from "@/components/enquiry-attribution";
import { site, siteOrigin } from "@/lib/site";
import { configuredGoogleVerification, DEFAULT_SEO_TITLE } from "@/lib/seo";
const verification = configuredGoogleVerification(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
export const metadata: Metadata = {
  ...(siteOrigin ? { metadataBase: new URL(siteOrigin) } : {}),
  title: { default: DEFAULT_SEO_TITLE, template: "%s | MAIVIDA" },
  description: site.description,
  applicationName: "MAIVIDA",
  ...(verification ? { verification: { google: verification } } : {}),
  robots: { index: true, follow: true },
  openGraph: { type: "website", locale: "en_US", siteName: "MAIVIDA", title: DEFAULT_SEO_TITLE, description: site.description, ...(siteOrigin ? { url: siteOrigin, images: [{ url: "/images/og-cover.png", width: 1200, height: 630, alt: "MAIVIDA — Cutting tools. Clear requirements." }] } : {}) },
  twitter: { card: "summary_large_image", title: DEFAULT_SEO_TITLE, description: site.description, ...(siteOrigin ? { images: ["/images/og-cover.png"] } : {}) },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><EnquiryAttribution /><a href="#main" className="skip-link">Skip to main content</a><Header /><main id="main" tabIndex={-1}>{children}</main><Footer /><WhatsAppButton /></body></html>; }
