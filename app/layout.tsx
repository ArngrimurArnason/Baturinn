import type { Metadata } from "next";
import Navbar from "../components/nav";
import Footer from "../components/footer";
import { Ultra, Chivo } from "next/font/google";
import "./globals.css";

const ultra = Ultra({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-ultra",
});

const chivo = Chivo({
  weight: ["400", "500", "700"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-chivo",
});

export const metadata: Metadata = {
  title: "Baturinn",
  description: "Tilbuinn að verða sjóveikur ?",
  icons: {
    // Favicon.com
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="is" className={`${ultra.variable} ${chivo.variable}`}>
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
