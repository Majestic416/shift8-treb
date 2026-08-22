import type { Metadata } from "next";
import { Instrument_Serif, Outfit } from "next/font/google";
import "./globals.css";

const sans = Outfit({ variable: "--font-sans", subsets: ["latin"] });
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
  title: "Northstar PropTx Lab — Toronto Listing Explorer",
  description: "A private Northstar-branded, WordPress-free PropTx listing prototype.",
  openGraph: {
    title: "Northstar PropTx Lab",
    description: "Live IDX, reimagined in the Northstar experience.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Northstar PropTx Lab — a private Toronto listing experiment" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Northstar PropTx Lab",
    description: "Live IDX, reimagined in the Northstar experience.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${sans.variable} ${serif.variable}`}>{children}</body></html>;
}
