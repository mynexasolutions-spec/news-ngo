import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Quote, Target } from "lucide-react";
import { org, photos } from "@/lib/data";

export default function About() {
  return (
    <section id="about" className="py-20 sm:py-28">
      <div className="container-x">
        {/* Row 1: photo + story, equal height */}
        <div className="grid gap-14 lg:grid-cols-2 lg:items-stretch lg:gap-16">
          {/* Photo collage — stretches to the height of the text column on desktop */}
          <div className="relative pb-6 pl-6" data-reveal>
            <div aria-hidden className="absolute bottom-0 left-0 h-[70%] w-[70%] rounded-3xl bg-brand-orange" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl lg:aspect-auto lg:h-full lg:min-h-[460px]">
              <Image
                src={photos.heroLab}
                alt="Trainees at work in the NEWS computer lab"
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 45vw, 95vw"
                className="object-cover"
              />
            </div>
            <div className="absolute right-5 bottom-0 w-36 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:w-52">
              <div className="relative aspect-[4/3]">
                <Image
                  src={photos.remedial3}
                  alt="Children in a remedial education class"
                  fill
                  placeholder="blur"
                  sizes="210px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute top-6 left-0 animate-float rounded-2xl bg-white px-4 py-3 shadow-xl sm:top-8 sm:px-5 sm:py-4">
              <p className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">10+</p>
              <p className="text-sm font-semibold text-ink">Years of service</p>
            </div>
          </div>

          {/* Story */}
          <div className="flex flex-col justify-center" data-reveal style={{ ["--reveal-delay" as string]: "100ms" }}>
            <p className="mb-3 text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">
              About NEWS NGO
            </p>
            <h2 className="font-display text-3xl leading-tight font-bold text-navy-900 sm:text-4xl">
              Nice Education Welfare Society
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-brand-orange" />
            <p className="mt-6 text-para text-ink">
              NEWS is a Delhi-based registered non-governmental organisation, established in 2015,
              creating lasting social impact through education, skill development, healthcare,
              women empowerment and community development.
            </p>
            <p className="mt-4 text-para text-ink">
              We specialise in skill development and livelihood programmes that help youth gain
              industry-relevant skills and find meaningful work. With a strong grassroots presence in
              Delhi NCR, we work with government bodies, companies, educational institutions and
              development partners so that people from economically weaker sections get a fair
              chance to learn, grow and build a dignified future.
            </p>

            <div className="mt-8 flex flex-col gap-5 rounded-2xl bg-navy-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <Quote className="size-8 shrink-0 text-brand-orange" />
                <div>
                  <p className="font-display text-lg font-bold">{org.chief.name}</p>
                  <p className="text-base text-white">{org.chief.designation}</p>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-base font-bold transition hover:bg-white hover:text-navy-900"
              >
                Get in touch <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Row 2: vision & mission, full width, equal height */}
        <div className="mt-16 grid gap-6 md:grid-cols-2">
          <div
            className="flex flex-col items-start gap-4 rounded-3xl border border-brand-blue/15 bg-brand-blue-soft p-6 sm:flex-row sm:gap-5 sm:p-8"
            data-reveal
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-brand-blue shadow-sm">
              <Eye className="size-7" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-bold text-navy-900">Our Vision</h3>
              <p className="mt-2 text-para text-ink">
                To secure education for all by ensuring access to quality, affordable education,
                with special emphasis on skill development for youth.
              </p>
            </div>
          </div>
          <div
            className="flex flex-col items-start gap-4 rounded-3xl border border-brand-orange/15 bg-brand-orange-soft p-6 sm:flex-row sm:gap-5 sm:p-8"
            data-reveal
            style={{ ["--reveal-delay" as string]: "100ms" }}
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-brand-orange shadow-sm">
              <Target className="size-7" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-bold text-navy-900">Our Mission</h3>
              <p className="mt-2 text-para text-ink">
                To provide quality, free education and vocational training to underprivileged
                children and youth.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
