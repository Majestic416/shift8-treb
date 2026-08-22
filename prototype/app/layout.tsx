import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

const sans = DM_Sans({ variable: "--font-sans", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  metadataBase: (() => {
    const configured = process.env.SITE_URL;
    if (configured) {
      try {
        const url = new URL(configured);
        if (url.protocol === "https:") return url;
      } catch {
        // Ignore malformed runtime configuration and use the local preview origin.
      }
    }
    return new URL("http://localhost:4178");
  })(),
  title: "PropTx Lab — Standalone Listing Explorer",
  description: "A private, WordPress-free PropTx listing prototype built to compare Shift8, Northstar, and BrokerBase.",
  openGraph: {
    title: "PropTx Lab",
    description: "A standalone Toronto listing explorer.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "PropTx Lab — a standalone Toronto listing explorer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PropTx Lab",
    description: "A standalone Toronto listing explorer.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${sans.variable} ${serif.variable}`}>{children}</body></html>;
}
