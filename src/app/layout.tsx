import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/Reveal";
import FloatingActions from "@/components/FloatingActions";
import { pageMeta, siteName, siteUrl } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  ...pageMeta(
    "NEWS NGO | Education & Skills for a Better Tomorrow",
    "Nice Education Welfare Society (NEWS) is a Delhi-based NGO, established in 2015, working for education, skill development, women empowerment, health and environmental conservation.",
  ),
  keywords: [
    "NGO in Delhi",
    "Nice Education Welfare Society",
    "NEWS NGO",
    "skill development",
    "women empowerment",
    "remedial education",
    "80G donation",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0a1f4d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: smooth for in-page anchors, instant jump to top on page change
    <html lang="en" className="antialiased" data-scroll-behavior="smooth">
      <body className="min-h-screen overflow-x-hidden">
        <Header />
        {children}
        <Footer />
        <FloatingActions />
        <RevealObserver />
      </body>
    </html>
  );
}
