import { Atkinson_Hyperlegible_Next, Literata } from "next/font/google";
import "./globals.css";

// Controls in Atkinson Hyperlegible; anything read from a document in Literata, an e-book face.
const ui = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson" });
const reading = Literata({ subsets: ["latin"], variable: "--font-literata" });

export const metadata = {
  title: "DocChat",
  description: "Ask your documents a question and see where the answer comes from.",
};
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#1d5a47" };

export default function Layout({ children }) {
  return (
    <html lang="en" className={`${ui.variable} ${reading.variable}`}>
      <body>{children}</body>
    </html>
  );
}
