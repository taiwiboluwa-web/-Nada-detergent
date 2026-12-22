import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nada-detergent.vercel.app"),
  icons: { icon: "/nada-logo.svg" },
  title: {
    default: "Nada Nigeria | Clean More. Spend Less.",
    template: "%s | Nada Nigeria"
  },
  description: "Meet Nada Nigeria. Discover the brand, explore its cleaning range and connect with the team. Clean More. Spend Less.",
  openGraph: {
    title: "Nada Nigeria | Clean More. Spend Less.",
    description: "A cleaner home. A smarter choice.",
    type: "website",
    locale: "en_NG",
    siteName: "Nada Nigeria",
    images: [{ url: "/nada-social-preview.webp", width: 400, height: 400, alt: "Nada Detergent mascot and Clean More Spend Less brand logo" }]
  },
  twitter: { card: "summary_large_image", title: "Nada Nigeria", description: "Clean More. Spend Less.", images: ["/nada-social-preview.webp"] },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}