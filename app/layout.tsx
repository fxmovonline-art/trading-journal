import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Trading Journal",
    template: "%s | Trading Journal",
  },
  description: "Track, analyze, and manage your trading portfolio with Trading Journal. Monitor your trades, profit/loss, and balance in real-time.",
  keywords: ["trading", "journal", "portfolio", "trading analysis", "profit tracking"],
  authors: [{ name: "Trading Journal Team" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://trading-journal.com",
    title: "Trading Journal",
    description: "Track, analyze, and manage your trading portfolio",
    siteName: "Trading Journal",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#020617] text-white">{children}</body>
    </html>
  );
}
