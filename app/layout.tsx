import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BILIKA | Everyday finds, better prices",
  description:
    "Shop considered everyday essentials, fresh finds, and curated deals at BILIKA.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poppins.variable} dark`}>
      <body
        className={`${poppins.className} min-h-screen bg-black text-white antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
