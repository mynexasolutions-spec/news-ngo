import type { StaticImageData } from "next/image";

import heroLab from "@/assets/photos/hero-lab.jpg";
import skills1 from "@/assets/photos/skills-1.jpg";
import skills2 from "@/assets/photos/skills-2.jpg";
import skills3 from "@/assets/photos/skills-3.jpg";
import skills4 from "@/assets/photos/skills-4.jpg";
import women1 from "@/assets/photos/women-1.jpg";
import women2 from "@/assets/photos/women-2.jpg";
import women3 from "@/assets/photos/women-3.jpg";
import remedial1 from "@/assets/photos/remedial-1.jpg";
import remedial2 from "@/assets/photos/remedial-2.jpg";
import remedial3 from "@/assets/photos/remedial-3.jpg";
import health1 from "@/assets/photos/health-1.jpg";
import health2 from "@/assets/photos/health-2.jpg";
import health3 from "@/assets/photos/health-3.jpg";

import env2 from "@/assets/photos/env-2.jpg";
import env3 from "@/assets/photos/env-3.jpg";
import env4 from "@/assets/photos/env-4.jpg";
import env5 from "@/assets/photos/env-5.jpg";
import g1 from "@/assets/photos/g-1.jpg";
import g2 from "@/assets/photos/g-2.jpg";
import g3 from "@/assets/photos/g-3.jpg";
import g4 from "@/assets/photos/g-4.jpg";
import g5 from "@/assets/photos/g-5.jpg";
import g6 from "@/assets/photos/g-6.jpg";
import g7 from "@/assets/photos/g-7.jpg";
import g8 from "@/assets/photos/g-8.jpg";
import g9 from "@/assets/photos/g-9.jpg";
import g10 from "@/assets/photos/g-10.jpg";
import g11 from "@/assets/photos/g-11.jpg";
import g12 from "@/assets/photos/g-12.jpg";
import g13 from "@/assets/photos/g-13.jpg";
import g14 from "@/assets/photos/g-14.jpg";
import g15 from "@/assets/photos/g-15.jpg";
import g16 from "@/assets/photos/g-16.jpg";
import g17 from "@/assets/photos/g-17.jpg";

import logoUnnati from "@/assets/logos/logo-unnati.png";
import logoEtasha from "@/assets/logos/logo-etasha.png";
import logoHHH from "@/assets/logos/logo-headheldhigh.png";
import logoSukarya from "@/assets/logos/logo-sukarya.png";
import logoNavjyoti from "@/assets/logos/logo-navjyoti.png";
import logoIifs from "@/assets/logos/logo-iifs.png";

export const photos = {
  heroLab,
  hero: g17,
  remedial1,
  remedial3,
  env4,
  skills3,
  women2,
  health3,
  g7,
  g9,
  g11,
};

export const org = {
  name: "Nice Education Welfare Society",
  short: "NEWS NGO",
  founded: 2015,
  email: "news.ngo085@gmail.com",
  phones: ["+91-9136516574", "+91-8882484504"],
  chief: {
    name: "Mr. Harun Siddiqui",
    designation: "Founder & General Secretary",
  },
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Programs", href: "/programs" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export type ProgramKey = "skills" | "women" | "remedial" | "health" | "env";

export type Program = {
  key: ProgramKey;
  /** URL segment: /programs/<slug> */
  slug: string;
  /** Matching category in the photo gallery */
  galleryCat: GalleryItem["cat"];
  title: string;
  short: string;
  tagline: string;
  accent: "blue" | "orange" | "green" | "rose" | "emerald";
  cover: StaticImageData;
  images: StaticImageData[];
  paragraphs: string[];
  listTitle: string;
  list: string[];
};

export const programs: Program[] = [
  {
    key: "skills",
    slug: "skills-development",
    galleryCat: "Skills",
    title: "Skills Development & Livelihood",
    short: "Skills & Livelihood",
    tagline: "Job-ready training that connects youth with employment.",
    accent: "blue",
    cover: skills3,
    images: [skills3, skills1, skills2, skills4],
    paragraphs: [
      "We run employment-oriented skill training programmes that connect youth with jobs, make them self-reliant and prepare them for a better future.",
      "Training goes beyond technical skills: learners build communication, personality, digital literacy and interview skills, and receive job placement and employment support after completing the course.",
    ],
    listTitle: "Training trades",
    list: [
      "Business Associate",
      "BPO",
      "BFSI (Banking, Financial Services & Insurance)",
      "Retail Associate",
      "Office Executive",
    ],
  },
  {
    key: "women",
    slug: "women-empowerment",
    galleryCat: "Women",
    title: "Women Empowerment",
    short: "Women Empowerment",
    tagline: "Skills, confidence and income for women and girls.",
    accent: "orange",
    cover: women2,
    images: [women2, women1, women3],
    paragraphs: [
      "Our Women Empowerment Programme helps women become financially independent through vocational training, building self-confidence and strengthening their social and economic status.",
      "Participants also learn professional communication, customer handling, online product selling, social media marketing and basic business management, so they can find jobs or start their own small businesses.",
    ],
    listTitle: "Courses offered",
    list: [
      "Sewing Machine Operator",
      "Fashion Designing",
      "Beautician",
      "Digital Literacy & Online Selling",
    ],
  },
  {
    key: "remedial",
    slug: "remedial-education",
    galleryCat: "Education",
    title: "Remedial Education",
    short: "Remedial Education",
    tagline: "Extra learning support for children in Classes 1 to 5.",
    accent: "green",
    cover: remedial1,
    images: [remedial1, remedial3, remedial2],
    paragraphs: [
      "We give academic support to children in Classes 1 to 5 of government schools who need extra guidance and individual attention.",
      "Through creative and interactive learning we strengthen foundations, build confidence and help reduce school drop-out rates.",
    ],
    listTitle: "What children learn",
    list: [
      "Reading & writing skills",
      "Mathematics & language development",
      "General knowledge",
      "Basic computer education",
      "Communication & personality development",
    ],
  },
  {
    key: "health",
    slug: "health-hygiene",
    galleryCat: "Health",
    title: "Health & Hygiene",
    short: "Health & Hygiene",
    tagline: "Awareness sessions and hygiene kits for families in need.",
    accent: "rose",
    cover: health2,
    images: [health2, health1, health3],
    paragraphs: [
      "Regular awareness sessions help children, women and economically weaker families adopt healthy and safe daily habits.",
      "We also distribute hygiene support material such as soap, sanitary pads, toothbrushes, toothpaste, masks and hand wash to people in need.",
    ],
    listTitle: "Session topics",
    list: [
      "Personal hygiene & cleanliness",
      "Nutrition & safe drinking water",
      "Menstrual hygiene",
      "Hand washing & infection prevention",
    ],
  },
  {
    key: "env",
    slug: "environmental-conservation",
    galleryCat: "Environment",
    title: "Environmental Conservation",
    short: "Environmental Conservation",
    tagline: "Tree plantation drives and green-living campaigns.",
    accent: "emerald",
    cover: env2,
    images: [env2, env3, env5, env4],
    paragraphs: [
      "Under our Green Earth Initiative we organise tree plantation drives to increase green cover, conserve biodiversity and improve air quality.",
      "Cleanliness drives, school campaigns and awareness sessions on climate change and the SDGs encourage communities to live sustainably.",
    ],
    listTitle: "Focus areas",
    list: [
      "Tree plantation drives",
      "Pollution control & waste management",
      "Water conservation",
      "Reducing plastic use",
      "Climate change & SDG awareness",
    ],
  },
];

export const registrations = [
  { title: "Society Registration Act 1860", sub: "Delhi", value: "S-E/629/Distt. South-East/2015" },
  { title: "12A", sub: "Income Tax Act", value: "AAABN1223C25DL01" },
  { title: "80G", sub: "Income Tax Act", value: "AAABN1223C25DL02" },
  { title: "NGO Darpan", sub: "NITI Aayog", value: "DL/2018/0206972" },
  { title: "CSR-1", sub: "Certificate", value: "CSR00012826" },
  { title: "PAN", sub: "Permanent Account No.", value: "AAABN1223C" },
];

export const offices = [
  {
    label: "Registered / Head Office",
    city: "New Delhi",
    address: "F-1/310, Near Shiv Durga Mandir, Sangam Vihar, New Delhi 110080",
  },
  {
    label: "Branch Office",
    city: "New Delhi",
    address: "F-2/145, Ratiya Marg, Sangam Vihar, New Delhi 110080",
  },
  {
    label: "Branch Office",
    city: "Faridabad",
    address: "H. No. 30, Gali No. 3, Shiv Enclave, Ismailepur, Faridabad, Haryana 121003",
  },
  {
    label: "Branch Office",
    city: "Aligarh",
    address: "Building No. 119, Vill. & Post Tapal, Tehsil Khair, NH22A Road, Aligarh, U.P. 202165",
  },
];

export const partners = [
  { name: "Unnati", logo: logoUnnati },
  { name: "ETASHA Society", logo: logoEtasha },
  { name: "Head Held High", logo: logoHHH },
  { name: "Sukarya", logo: logoSukarya },
  { name: "Navjyoti Global Solutions", logo: logoNavjyoti },
  { name: "IL&FS Institute of Skills", logo: logoIifs },
];

export type GalleryItem = {
  src: StaticImageData;
  alt: string;
  cat: "Skills" | "Women" | "Education" | "Health" | "Environment" | "Events";
};

export const gallery: GalleryItem[] = [
  { src: g17, alt: "Girls holding their course completion certificates", cat: "Women" },
  { src: g1, alt: "Students training in the computer lab", cat: "Skills" },
  { src: remedial1, alt: "Children studying together in a remedial class", cat: "Education" },
  { src: env4, alt: "Volunteers planting a sapling", cat: "Environment" },
  { src: g9, alt: "Independence Day celebration with students", cat: "Events" },
  { src: health3, alt: "Hygiene kit distribution under the Save Humanity drive", cat: "Health" },
  { src: g4, alt: "A trainee practising on the computer", cat: "Skills" },
  { src: women1, alt: "Women in the computer literacy class", cat: "Women" },
  { src: g15, alt: "Healthcare trainees in white coats", cat: "Skills" },
  { src: g7, alt: "Trainees celebrating New Year at the centre", cat: "Events" },
  { src: env3, alt: "Tree plantation drive with local police", cat: "Environment" },
  { src: g13, alt: "Patient-care practical training session", cat: "Skills" },
  { src: g8, alt: "Women making rangoli during a group activity", cat: "Women" },
  { src: remedial2, alt: "Children attending an evening learning session", cat: "Education" },
  { src: health1, alt: "Health check-up camp", cat: "Health" },
  { src: g14, alt: "Counselling session with parents and youth", cat: "Events" },
  { src: g2, alt: "Batch of learners at their workstations", cat: "Skills" },
  { src: women3, alt: "Trainees on an industry exposure visit", cat: "Women" },
  { src: g11, alt: "Group photo of a training batch", cat: "Events" },
  { src: g6, alt: "Women learning macramé craft", cat: "Women" },
  { src: g10, alt: "Classroom session with healthcare trainees", cat: "Skills" },
  { src: env5, alt: "Youth volunteers planting trees in a park", cat: "Environment" },
  { src: g3, alt: "Learners during a digital literacy class", cat: "Skills" },
  { src: g16, alt: "Community health awareness meeting", cat: "Health" },
  { src: g5, alt: "Collection of relief material at the NEWS office", cat: "Events" },
  { src: g12, alt: "Students in the computer training room", cat: "Skills" },
  { src: skills1, alt: "Interactive activity during a soft-skills session", cat: "Skills" },
  { src: heroLab, alt: "Full computer lab of trainees", cat: "Skills" },
];

export const programHref = (p: Program) => `/programs/${p.slug}`;

export const whatsappNumber = "919136516574";
