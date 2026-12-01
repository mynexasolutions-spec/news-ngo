import Header from "@/components/Header";
import { getProgramLinks } from "@/lib/content";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";

/** Public website chrome: header, footer and the floating call/WhatsApp buttons. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header programs={await getProgramLinks()} />
      {children}
      <Footer />
      <FloatingActions />
    </>
  );
}
