import { Schibsted_Grotesk, Source_Serif_4 } from "next/font/google";
import "./globals.css";

// Interface in the grotesk, anything read from a document in the serif.
const ui = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-ui" });
const reading = Source_Serif_4({ subsets: ["latin"], variable: "--font-reading" });

export const metadata = { title: "DocChat" };
export const viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }) {
  return (
    <html lang="en" className={`${ui.variable} ${reading.variable}`}>
      <body>{children}</body>
    </html>
  );
}
