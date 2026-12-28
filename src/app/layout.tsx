import type { Metadata } from "next";
import "./globals.css";
import "./nada-showcase.css";
import NadaThreeShowcase from "./NadaThreeShowcase";

const siteUrl = "https://nada-nigeria.vercel.app";
const socialLinks = [
  "https://www.instagram.com/nada.nigeria/",
  "https://www.tiktok.com/@nada.nigeria",
  "https://www.facebook.com/nadanigeria.co",
  "https://linktr.ee/nada.nigeria"
];

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: "/nada-logo.svg" },
  title: { default: "Nada Nigeria | Clean More. Spend Less.", template: "%s | Nada Nigeria" },
  description: "Discover Nada Nigeria's cleaning range, multipurpose cleaning soap and everyday brand story. Clean More. Spend Less. Connect with Nada Nigeria.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Nada Nigeria | Clean More. Spend Less.",
    description: "Discover the Nada cleaning range. A little more clean, a little more joy in your everyday.",
    type: "website",
    locale: "en_NG",
    siteName: "Nada Nigeria",
    url: siteUrl,
    images: [{ url: "/nada-social-preview.webp", width: 400, height: 400, alt: "Nada Detergent mascot and Clean More Spend Less brand logo" }]
  },
  twitter: { card: "summary_large_image", title: "Nada Nigeria", description: "Clean More. Spend Less.", images: ["/nada-social-preview.webp"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Nada Nigeria",
    url: siteUrl,
    logo: `${siteUrl}/nada-logo.svg`,
    sameAs: socialLinks,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+2349133337770",
      contactType: "customer service",
      areaServed: "NG",
      availableLanguage: ["English"]
    }
  };

  return (
    <html lang="en-NG">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <NadaThreeShowcase />
        {children}
      </body>
    </html>
  );
}
