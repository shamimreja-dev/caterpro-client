import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-sans" });

export const metadata = {
  title: { default: "CaterPro — Catering Service Management Platform", template: "%s | CaterPro" },
  description: "Compare catering packages, book events and pay after the service is delivered.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans">
        <Toaster position="top-right" toastOptions={{ style: { borderRadius: "10px" } }} />
        {children}
      </body>
    </html>
  );
}