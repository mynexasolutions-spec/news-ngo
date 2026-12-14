import Hero from "@/components/Hero";
import About from "@/components/About";
import { ProgramDetails, ProgramsGrid } from "@/components/Programs";
import { Recognition, RealChange } from "@/components/Impact";
import GalleryPreview from "@/components/GalleryPreview";
import { Legal, Partners } from "@/components/Partners";
import Contact from "@/components/Contact";
import { DonateCTA } from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import { OrganizationJsonLd } from "@/components/JsonLd";

export default function Home() {
  return (
    <>
      <OrganizationJsonLd />
      <PageTransition>
      <main>
        <Hero />
        <About />
        <ProgramsGrid />
        <ProgramDetails />
        <RealChange />
        <Recognition />
        <Legal viewAll />
        <GalleryPreview />
        <Partners />
        <Contact />
        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
