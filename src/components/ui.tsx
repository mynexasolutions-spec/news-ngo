import Image from "next/image";
import logo from "@/assets/logos/logo-news.png";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Image
      src={logo}
      alt="NEWS – Nice Education Welfare Society"
      className={`h-auto w-auto ${className}`}
      sizes="200px"
      preload
    />
  );
}

export function SectionHeading({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = "center",
  light = false,
}: {
  eyebrow?: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  align?: "center" | "left";
  light?: boolean;
}) {
  const center = align === "center";
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-2xl`} data-reveal>
      {eyebrow && (
        <p className="mb-3 text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-display text-3xl leading-tight font-bold sm:text-4xl ${
          light ? "text-white" : "text-navy-900"
        }`}
      >
        {title} {highlight && <span className="text-brand-orange">{highlight}</span>}
      </h2>
      <span
        className={`mt-4 block h-1 w-14 rounded-full bg-brand-orange ${center ? "mx-auto" : ""}`}
      />
      {subtitle && (
        <p className={`mt-5 text-para ${light ? "text-white" : "text-ink"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
