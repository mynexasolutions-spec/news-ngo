import Header from "@/components/Header";
import { getProgramLinks } from "@/lib/content";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import NotFoundContent from "@/components/NotFoundContent";

// Unmatched URLs render under the root layout only, so this page brings the site chrome itself.
export default async function NotFound() {
  return (
    <>
      <Header programs={await getProgramLinks()} />
      <NotFoundContent />
      <Footer />
      <FloatingActions />
    </>
  );
}
