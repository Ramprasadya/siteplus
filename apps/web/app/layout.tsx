import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ??
      process.env.AUTH_URL ??
      "https://sitepulse-21.vercel.app",
  ),
  title: {
    default: "SitePulse — Website & API Monitoring",
    template: "%s | SitePulse",
  },
  description:
    "Monitor your websites and APIs, detect downtime, track performance and receive automatic incident alerts.",
  applicationName: "SitePulse",
  keywords: [
    "uptime monitoring",
    "website monitoring",
    "API monitoring",
    "status page",
    "downtime alerts",
    "incident monitoring",
  ],
  authors: [{ name: "SitePulse" }],
  creator: "SitePulse",
  publisher: "SitePulse",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "SitePulse",
    title: "SitePulse — Website & API Monitoring",
    description:
      "Know before your customers do. Monitor websites and APIs, detect downtime and receive automatic incident alerts.",
    images: [
      {
        url: "/og.png",
        width: 1901,
        height: 907,
        alt: "SitePulse website and API monitoring",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SitePulse — Website & API Monitoring",
    description:
      "Monitor your websites and APIs, detect downtime, track performance and receive automatic incident alerts.",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Toaster richColors position="top-right"  closeButton />
        {children}
      </body>
    </html>
  );
}
