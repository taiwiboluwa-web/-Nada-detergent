import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nada.com.ng"),
  title: {
    default: "Nada Nigeria | Clean More. Spend Less.",
    template: "%s | Nada Nigeria"
  },
  description: "Discover Nada Nigeria and explore its household cleaning product range. Clean More. Spend Less.",
  openGraph: {
    title: "Nada Nigeria | Clean More. Spend Less.",
    description: "A cleaner home. A smarter choice.",
    type: "website",
    locale: "en_NG",
    siteName: "Nada Nigeria"
  },
  twitter: { card: "summary_large_image", title: "Nada Nigeria", description: "Clean More. Spend Less." },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}