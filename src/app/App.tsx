import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useInView, useScroll, useSpring, useReducedMotion } from "motion/react";
import {
  ArrowUpRight, Menu, X, Mail,
  Instagram, Linkedin, ExternalLink,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { GrainOverlay } from "./components/ui/grain-overlay";
import { SectionLabel } from "./components/ui/section-label";
import { AnimatedCounter } from "./components/ui/animated-counter";
import { CustomCursor } from "../components/CustomCursor";
import { ScrollProgress } from "../components/ScrollProgress";
import { ChromaticText } from "../components/ChromaticText";
import { Magnetic } from "../components/Magnetic";
import { KintsugiSeam } from "../components/KintsugiSeam";
import { KintsugiPreloader } from "../components/KintsugiPreloader";
import { Gold3DText } from "../components/Gold3DText";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DATA & CONSTANTS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const DISPLAY_FONT = "'Big Shoulders Display', sans-serif";

const NAV_ITEMS = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Publicity Design", id: "publicity" },
  { label: "SM Campaigns", id: "campaigns" },
  { label: "Fan Arts", id: "fan-arts" },
  { label: "Skills", id: "skills" },
  { label: "Experience", id: "experience" },
  { label: "Contact", id: "contact" },
];

const SPECIALTIES = [
  "Graphic Designer",
  "Film Publicity Designer",
  "Movie Poster Designer",
  "UI/UX Designer",
  "Visual Designer",
  "Motion Graphics Designer",
  "Brand Identity Designer",
  "Video Editor",
];

const HERO_COLLAGE = [
  {
    img: "/hero/hero-section-1.webp",
    alt: "Peddi 1 Day To Go film countdown poster design",
    width: 1120,
    height: 1400,
    className: "left-[4%] top-[0%] -rotate-4 w-[clamp(115px,36vw,145px)] sm:w-[140px] md:left-[51%] md:top-[22%] md:-rotate-3 md:w-[clamp(115px,14vw,165px)] xl:left-[57%] xl:top-[18%] xl:-rotate-5 xl:w-[clamp(140px,15vw,230px)]",
    delay: 0,
  },
  {
    img: "/hero/hero-section-2.webp",
    alt: "Game Changer 300K+ Interests film milestone poster design",
    width: 1120,
    height: 1400,
    className: "left-[48%] top-[6%] rotate-3 w-[clamp(115px,36vw,145px)] sm:w-[140px] md:left-[66%] md:top-[18%] md:rotate-2 md:w-[clamp(115px,14vw,165px)] xl:left-[73%] xl:top-[15%] xl:rotate-4 xl:w-[clamp(140px,15vw,230px)]",
    delay: 0.15,
  },
  {
    img: "/hero/hero-section-3.webp",
    alt: "Obsession conceptual poster artwork",
    width: 1120,
    height: 1400,
    className: "left-[10%] top-[34%] rotate-2 w-[clamp(115px,36vw,145px)] sm:w-[140px] md:left-[55%] md:top-[46%] md:rotate-2 md:w-[clamp(115px,14vw,165px)] xl:left-[61%] xl:top-[54%] xl:rotate-3 xl:w-[clamp(140px,15vw,230px)]",
    delay: 0.3,
  },
  {
    img: "/hero/hero-section-4.webp",
    alt: "Bargad vintage transistor radio music poster design",
    width: 1120,
    height: 1400,
    className: "left-[46%] top-[38%] -rotate-3 w-[clamp(115px,36vw,145px)] sm:w-[140px] md:left-[70%] md:top-[42%] md:-rotate-2 md:w-[clamp(115px,14vw,165px)] xl:left-[78%] xl:top-[49%] xl:-rotate-3 xl:w-[clamp(140px,15vw,230px)]",
    delay: 0.45,
  },
];

const STATS = [
  { value: 3, suffix: "+", label: "Years Experience" },
  { value: 11, suffix: "+", label: "Feature Films" },
  { value: 4, suffix: "+", label: "Entertainment Brands" },
  { value: 100, suffix: "+", label: "Designs Delivered" },
];

export interface CampaignItem {
  id: number;
  title: string;
  year: string;
  img: string;
  width: number;
  height: number;
  description: string;
}

const PUBLICITY_CAMPAIGNS: CampaignItem[] = [
  {
    id: 1,
    title: "Game Changer",
    year: "2025",
    img: "/publicity/game-changer.webp",
    width: 1061,
    height: 1400,
    description: "Milestone & Countdown Posters",
  },
  {
    id: 2,
    title: "Keedaa Cola",
    year: "2023",
    img: "/publicity/keedaa-cola.webp",
    width: 1120,
    height: 1400,
    description: "Announcement Posters",
  },
  {
    id: 3,
    title: "Kaantha",
    year: "2025",
    img: "/publicity/kaantha-reel-thumb.webp",
    width: 788,
    height: 1400,
    description: "Reel Thumb & Google Ads Posters",
  },
  {
    id: 4,
    title: "Kishkindhapuri",
    year: "2025",
    img: "/publicity/kishkindhapuri-2dtg.webp",
    width: 1120,
    height: 1400,
    description: "Countdown Posters",
  },
  {
    id: 5,
    title: "Don Bosko",
    year: "2027",
    img: "/publicity/don-bosko.webp",
    width: 1120,
    height: 1400,
    description: "Onboarding Posters",
  },
  {
    id: 6,
    title: "Rathnam",
    year: "2024",
    img: "/publicity/rathnam-reel.webp",
    width: 788,
    height: 1400,
    description: "Reel Thumb & Public Rxn Videos",
  },
  {
    id: 7,
    title: "Makutam",
    year: "2027",
    img: "/publicity/makutam-hd.webp",
    width: 1120,
    height: 1400,
    description: "Announcement, Wishes & Review Posters",
  },
  {
    id: 8,
    title: "Raakaasa",
    year: "2027",
    img: "/publicity/raakaasa.webp",
    width: 1120,
    height: 1400,
    description: "Onboarding Posters",
  },
  {
    id: 9,
    title: "Gam Gam Ganesha",
    year: "2024",
    img: "/publicity/gam-gam-ganesha-spotify-backdrop.webp",
    width: 788,
    height: 1400,
    description: "Story Posts & Spotify Backdrops",
  },
  {
    id: 10,
    title: "17 YORC",
    year: "2024",
    img: "/publicity/17-yorc.webp",
    width: 1120,
    height: 1400,
    description: "17 Years of Ram Charan in Indian Cinema Trend Poster Campaign",
  },
  {
    id: 11,
    title: "Con Kaun",
    year: "2025",
    img: "/publicity/con-kaun.webp",
    width: 1120,
    height: 1400,
    description: "Concept Poster",
  },
  {
    id: 12,
    title: "Maya (2025)",
    year: "2025",
    img: "/publicity/maya-poster.webp",
    width: 1120,
    height: 1400,
    description: "Concept Poster, PreLook & Motion Graphics",
  },
];

export interface SocialMediaCampaignItem {
  id: number;
  brand: string;
  type: string;
  width: number;
  height: number;
  images: string[];
}

const SOCIAL_MEDIA_CAMPAIGNS: SocialMediaCampaignItem[] = [
  {
    id: 1,
    brand: "Pink Elephant Pictures",
    type: "Film Production Company",
    width: 960,
    height: 1200,
    images: [
      "/social-campaigns/pinkele1.webp",
      "/social-campaigns/pinkele2.webp",
      "/social-campaigns/pinkele3.webp",
    ],
  },
  {
    id: 2,
    brand: "Loukya Entertainments",
    type: "Film Production Company",
    width: 960,
    height: 1200,
    images: [
      "/social-campaigns/loukya1.webp",
      "/social-campaigns/loukya2.webp",
      "/social-campaigns/loukya3.webp",
    ],
  },
  {
    id: 3,
    brand: "Sreemaya Entertainments",
    type: "Film Production Company",
    width: 960,
    height: 1200,
    images: [
      "/social-campaigns/sreemaya1.webp",
      "/social-campaigns/sreemaya2.webp",
      "/social-campaigns/sreemaya3.webp",
    ],
  },
  {
    id: 4,
    brand: "AMC Engineering College",
    type: "Educational Institution",
    width: 960,
    height: 1200,
    images: [
      "/social-campaigns/amc1.webp",
      "/social-campaigns/amc2.webp",
      "/social-campaigns/amc3.webp",
      "/social-campaigns/amc4.webp",
    ],
  },
  {
    id: 5,
    brand: "London Kids Pre-School",
    type: "Educational Institution",
    width: 960,
    height: 1200,
    images: [
      "/social-campaigns/london-kids1.webp",
      "/social-campaigns/london-kids2.webp",
      "/social-campaigns/london-kids3.webp",
      "/social-campaigns/london-kids4.webp",
      "/social-campaigns/london-kids5.webp",
      "/social-campaigns/london-kids6.webp",
    ],
  },
  {
    id: 6,
    brand: "Inovact Social",
    type: "Networking App",
    width: 1200,
    height: 1200,
    images: [
      "/social-campaigns/inovact1.webp",
      "/social-campaigns/inovact2.webp",
    ],
  },
  {
    id: 7,
    brand: "SEWNA",
    type: "Custom Clothing Startup",
    width: 1400,
    height: 1400,
    images: [
      "/social-campaigns/sewna1.webp",
      "/social-campaigns/sewna2.webp",
      "/social-campaigns/sewna3.webp",
      "/social-campaigns/sewna4.webp",
    ],
  },
];

export interface FanArtItem {
  id: number;
  title: string;
  img: string;
  width: number;
  height: number;
}

const FAN_ARTS: FanArtItem[] = [
  { id: 1, title: "Peddi", img: "/fan-arts/fanart1-peddi.webp", width: 1120, height: 1400 },
  { id: 2, title: "Obsession", img: "/fan-arts/fanart2-obsession.webp", width: 1120, height: 1400 },
  { id: 3, title: "Orange", img: "/fan-arts/fanart3-orange.webp", width: 1120, height: 1400 },
  { id: 4, title: "Peddi 200 Days", img: "/fan-arts/fanart4-peddi200dtg.webp", width: 1119, height: 1400 },
  { id: 5, title: "OG", img: "/fan-arts/fanart5-og.webp", width: 1120, height: 1400 },
  { id: 6, title: "Coolie", img: "/fan-arts/fanart6-coolie.webp", width: 933, height: 1400 },
];

const SKILL_GROUPS = [
  {
    category: "Poster Design",
    description: "Movie publicity, branding and print creatives.",
    skills: [
      "Photoshop",
      "Illustrator",
      "InDesign",
      "Lightroom",
      "Canva",
    ],
  },
  {
    category: "Motion Design",
    description: "Motion graphics and animation workflows.",
    skills: [
      "After Effects",
      "Adobe XD",
      "Figma",
    ],
  },
  {
    category: "Video Editing",
    description: "Editing cinematic promotional content.",
    skills: [
      "Premiere Pro",
      "CapCut",
    ],
  },
  {
    category: "Web Design",
    description: "Interactive interfaces and responsive experiences.",
    skills: [
      "Figma",
      "HTML",
      "CSS",
      "JavaScript",
      "React",
    ],
  },
];

const EXPERIENCE_TIMELINE = [
  {
    company: "Ticket Factory",
    role: "Graphic Designer & Video Editor",
    period: "October 2023 – September 2025",
    descriptionPlaceholder: "Spearheaded visual publicity and digital marketing campaigns across theatrical film releases. Designed high-impact movie posters, motion graphics teasers, promotional social assets, and print collaterals while collaborating closely with film producers and marketing directors.",
    highlights: ["Film publicity", "Social campaigns", "Print design", "Marketing creatives", "Motion graphics"],
  },
  {
    company: "Inovact Social",
    role: "Graphic Design Intern",
    period: "September 2023 – March 2024",
    descriptionPlaceholder: "Developed core brand identities, digital promotional creatives, and social media campaign graphics. Collaborated with creative strategists to enhance audience engagement across multiple digital platforms.",
    highlights: ["Branding", "Digital campaigns", "Promotional creatives"],
  },
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// HOOKS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function useMousePosition() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, []);
  return pos;
}

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const handler = () => setY(window.scrollY);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);
  return y;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// NAVIGATION BAR
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function Nav() {
  const scrollY = useScrollY();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const scrolled = scrollY > 50;

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight / 3;
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_ITEMS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveId(NAV_ITEMS[i].id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header>
      <motion.nav
        aria-label="Primary navigation"
        data-kintsugi-occlude
        data-kintsugi-radius="0"
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          background: scrolled ? "rgba(249, 246, 239, 0.90)" : "rgba(250, 248, 243, 0.72)",
          backdropFilter: "blur(20px) saturate(165%)",
          WebkitBackdropFilter: "blur(20px) saturate(165%)",
          borderBottom: scrolled ? "1px solid rgba(184, 142, 61, 0.30)" : "1px solid rgba(184, 142, 61, 0.16)",
          boxShadow: scrolled ? "0 10px 30px -12px rgba(45, 34, 14, 0.10)" : "0 4px 18px -6px rgba(45, 34, 14, 0.05)",
        }}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between h-16 lg:h-20">
          <Magnetic strength={5} halo={10}>
            <a
              href="#home"
              aria-label="Sushanth Sapare — Home"
              onClick={(e) => scrollToSection(e, "home")}
              className="flex items-center"
            >
              <img
                src="/icons/ss-icon-photo.webp"
                alt="Sushanth Sapare monogram"
                width={256}
                height={256}
                decoding="async"
                className="h-8 sm:h-9 w-auto object-contain rounded-full ring-1 ring-[#B88E3D]/45 shadow-sm"
              />
            </a>
          </Magnetic>

          <div className="hidden lg:flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <Magnetic key={item.id} strength={6} halo={10}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => scrollToSection(e, item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative text-sm transition-colors duration-300 tracking-wide py-2 ${isActive ? "text-[#1A1917] font-bold" : "text-[#5C574F] hover:text-[#1A1917] font-medium"
                      }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                        style={{
                          background: "linear-gradient(90deg, #8F6C25 0%, #D9B35C 50%, #9E782E 100%)",
                        }}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </a>
                </Magnetic>
              );
            })}
          </div>

          <button
            className="lg:hidden text-[#1A1917] p-2 rounded-xl gold-metallic-btn border transition-all duration-200"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-navigation"
              className="lg:hidden border-t border-[#B88E3D]/20"
              style={{ background: "rgba(249, 246, 239, 0.97)", backdropFilter: "blur(20px)" }}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="px-6 py-8 flex flex-col gap-6">
                {NAV_ITEMS.map((item, i) => (
                  <motion.a
                    key={item.id}
                    href={`#${item.id}`}
                    className="text-3xl font-black text-[#1A1917] flex items-center justify-between"
                    style={{ fontFamily: DISPLAY_FONT }}
                    onClick={(e) => scrollToSection(e, item.id)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <span className={activeId === item.id ? "inline-block" : "text-[#1A1917]"}>
                      {activeId === item.id ? <Gold3DText tier="subheading">{item.label}</Gold3DText> : item.label}
                    </span>
                    {activeId === item.id && <span className="w-2.5 h-2.5 rounded-full bg-[#B88E3D]" />}
                  </motion.a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 1. HERO SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function Hero({ hideHeading = false }: { hideHeading?: boolean }) {
  const { x, y } = useMousePosition();
  const [specialty, setSpecialty] = useState(0);
  const [vp, setVp] = useState({ w: 1440, h: 900 });

  useEffect(() => {
    const update = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSpecialty((p) => (p + 1) % SPECIALTIES.length), 2600);
    return () => clearInterval(t);
  }, []);

  const rx = vp.w ? x / vp.w : 0.5;
  const ry = vp.h ? y / vp.h : 0.5;
  const mx = (rx - 0.5) * 30;

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="relative min-h-screen flex flex-col justify-start pt-28 pb-16 md:pt-0 md:justify-end md:pb-24 lg:pt-32 lg:pb-12 marble-hero overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 68vw 58vh at ${rx * 100}% ${ry * 100}%, rgba(196,158,78,0.10) 0%, transparent 65%)`,
          transition: "background 0.3s",
        }}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(138,116,74,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(138,116,74,0.045) 1px, transparent 1px)",
          backgroundSize: "88px 88px",
        }}
      />

      {/* Delicate Japanese Kintsugi fracture lines across the marble slab behind hero typography */}
      <KintsugiSeam
        variant="hero"
        className="absolute inset-0 w-full h-full opacity-80 z-[1]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <motion.div
          data-kintsugi-occlude
          data-kintsugi-radius="6"
          className="inline-flex items-center gap-2.5 mb-7 sm:mb-10 lg:mb-14"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <span
            className="w-2 h-2 rounded-full bg-[#B88E3D] availability-dot"
            style={{ boxShadow: "0 0 8px rgba(184, 142, 61, 0.65)" }}
          />
          <span className="text-[#5E5950] text-xs tracking-[0.18em] uppercase font-semibold">
            Available for projects
          </span>
        </motion.div>

        <h1 className="m-0">
          <span className="block overflow-hidden pt-5 -mt-5 pb-4 px-3 -mx-3">
            <motion.span
              className={`block font-black leading-[0.86] tracking-tighter text-[clamp(4.4rem,21vw,6.8rem)] md:text-[clamp(3.3rem,12.35vw,12.35rem)] ${hideHeading ? "opacity-0" : "opacity-100"}`}
              style={{ fontFamily: DISPLAY_FONT }}
              initial={{ y: 0 }}
              animate={{ y: 0 }}
              transition={{ delay: 0.05, duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <ChromaticText text="SUSHANTH" variant="solid" heroLine="1" />
            </motion.span>
          </span>
          {" "}
          <span className="block overflow-hidden pt-5 -mt-5 pb-4 px-3 -mx-3 mb-4 sm:mb-8 lg:mb-12">
            <motion.span
              className={`block font-black leading-[0.86] tracking-tighter text-[clamp(4.4rem,21vw,6.8rem)] md:text-[clamp(3.3rem,12.35vw,12.35rem)] ${hideHeading ? "opacity-0" : "opacity-100"}`}
              style={{ fontFamily: DISPLAY_FONT }}
              initial={{ y: 0 }}
              animate={{ y: 0 }}
              transition={{ delay: 0.15, duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <ChromaticText text="SAPARE" variant="outline" heroLine="2" />
            </motion.span>
          </span>
        </h1>

        <motion.div
          data-kintsugi-occlude
          data-kintsugi-radius="6"
          className="inline-flex items-center gap-3.5 sm:gap-5 pt-1 sm:pt-2"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.9 }}
        >
          <div
            className="w-1 sm:w-1.5 h-6 sm:h-8 rounded-full"
            style={{
              background: "linear-gradient(180deg, #E7CD89 0%, #B88E3D 55%, #84611E 100%)",
              boxShadow: "0 2px 10px rgba(184, 142, 61, 0.35)",
            }}
          />
          <div className="overflow-hidden h-7 sm:h-9 flex items-center">
            <AnimatePresence mode="wait">
              <motion.span
                key={specialty}
                className="block text-base sm:text-xl md:text-2xl font-bold tracking-wide text-[#1A1917]/90 leading-none"
                initial={{ y: 32, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -32, opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                {SPECIALTIES[specialty]}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Hero CTA Buttons */}
        <motion.div
          className="flex flex-row items-stretch sm:items-center gap-2.5 sm:gap-4 pt-6 sm:pt-10"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.9 }}
        >
          <Magnetic
            strength={10}
            halo={7}
            className="flex flex-[1.2] sm:flex-none sm:w-auto min-w-0"
            innerClassName="flex w-full sm:w-auto"
          >
            <motion.a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full sm:w-auto px-2.5 min-[360px]:px-3.5 sm:px-7 py-3.5 sm:py-4 gold-metallic-btn text-[#1A1917] font-bold text-[11px] min-[360px]:text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 sm:gap-2.5 whitespace-nowrap transition-all duration-300 border focus:outline-none focus:ring-2 focus:ring-[#B88E3D]/55 cursor-pointer"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>Let's Work Together</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
            </motion.a>
          </Magnetic>

          <Magnetic
            strength={10}
            halo={7}
            className="flex flex-1 sm:flex-none sm:w-auto min-w-0"
            innerClassName="flex w-full sm:w-auto"
          >
            <motion.a
              href="https://drive.google.com/drive/folders/192L5jp9yh81iSZgca5p979pYVhYZzG9y?usp=drive_link"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View Resume (opens in a new tab)"
              className="group w-full sm:w-auto px-2.5 min-[360px]:px-3.5 sm:px-7 py-3.5 sm:py-4 marble-panel border border-[#B88E3D]/35 hover:border-[#B88E3D] text-[#1A1917] font-bold text-[11px] min-[360px]:text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 sm:gap-2.5 whitespace-nowrap transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#B88E3D]/55 cursor-pointer"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>View Resume</span>
              <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0 text-[#5E5950] group-hover:text-[#9A7428] transition-colors" />
            </motion.a>
          </Magnetic>
        </motion.div>
      </div>

      <div className="relative w-full max-w-[340px] sm:max-w-[420px] mx-auto h-[260px] sm:h-[290px] mt-12 mb-4 md:absolute md:inset-0 md:max-w-none md:h-full md:mt-0 md:mb-0 md:pointer-events-none z-10 md:z-[8] lg:top-32 lg:bottom-auto">
        {HERO_COLLAGE.map((card, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-xl overflow-hidden border border-[#B88E3D]/35 ring-1 ring-white/80 bg-[#FAF8F3] shadow-[0_18px_40px_-14px_rgba(38,29,12,0.22)] ${card.className}`}
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{
              opacity: 1,
              y: [0, -10, 0],
              x: mx * (i % 2 === 0 ? 0.06 : -0.06),
              scale: 1,
            }}
            transition={{
              opacity: { delay: 0.8 + card.delay, duration: 0.7 },
              scale: { delay: 0.8 + card.delay, duration: 0.7 },
              y: { duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 },
              x: { duration: 0.8, ease: "easeOut" },
            }}
          >
            <img
              src={card.img}
              alt={card.alt}
              width={card.width}
              height={card.height}
              decoding="async"
              fetchPriority={i === 0 ? "high" : "auto"}
              className="w-full object-cover aspect-[3/4]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 2. ABOUT SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function About() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="about" ref={ref} className="relative py-28 lg:py-44 marble-ivory overflow-hidden">
      <KintsugiSeam
        variant="corner"
        className="absolute top-6 right-0 w-[300px] sm:w-[380px] opacity-55"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <SectionLabel label="01 — ABOUT" />

        <div className="grid lg:grid-cols-2 gap-14 lg:gap-24 items-start">
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative aspect-[3/4] max-w-[460px] rounded-2xl overflow-hidden bg-[#EFEBE2] border border-[#B88E3D]/30 shadow-[0_24px_48px_-16px_rgba(42,33,18,0.18)]">
              <img
                src="/about/about-section-photo.webp"
                alt="Portrait of Sushanth Sapare, Graphic Designer and Film Publicity Designer"
                width={831}
                height={1248}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-100"
              />
              <div className="absolute top-5 left-5 w-10 h-10 border-t-[2.5px] border-l-[2.5px] border-[#DFC078]" />
              <div className="absolute bottom-5 right-5 w-10 h-10 border-b-[2.5px] border-r-[2.5px] border-[#DFC078]" />
            </div>

            <motion.div
              className="absolute -bottom-4 lg:-right-8 right-0 gold-metallic-btn border rounded-2xl px-6 py-5 transition-all duration-300 select-none"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={
                isInView
                  ? {
                      opacity: 1,
                      scale: 1,
                      transition: { delay: 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                    }
                  : {}
              }
              whileHover={{
                scale: 1.02,
                y: -2,
                transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
              }}
            >
              <div
                className="text-4xl font-black text-[#1A1917] leading-none"
                style={{ fontFamily: DISPLAY_FONT }}
              >
                <AnimatedCounter value={3} suffix="+" />
              </div>
              <div className="text-xs text-[#1A1917] font-semibold mt-1 whitespace-nowrap">Years of Excellence</div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2
              data-kintsugi-occlude
              className="w-fit font-black leading-[0.88] tracking-tight text-[#1A1917] mb-8"
              style={{
                fontFamily: DISPLAY_FONT,
                fontSize: "clamp(2.8rem, 6vw, 5.5rem)",
              }}
            >
              CRAFTING<br />
              <Gold3DText tier="display">CINEMA</Gold3DText><br />
              IN PIXELS
            </h2>

            <p data-kintsugi-occlude className="text-[#4A4742] text-lg leading-relaxed mb-5">
              Creative Graphic Designer, Film Publicity Designer, and UI/UX Designer with 3+ years of experience specializing in film marketing design, branding, and social media campaign design.
            </p>
            <p data-kintsugi-occlude className="text-[#5E5950] text-lg leading-relaxed mb-9">
              Worked with production houses, entertainment brands, startups, and educational institutions as a Visual Designer—creating movie posters, film publicity campaigns, brand identities, and motion graphics that tell stories before a word is read.
            </p>

            <div className="grid grid-cols-2 gap-x-8 gap-y-8">
              {STATS.map((stat) => (
                <div key={stat.label} data-kintsugi-occlude className="border-l-2 border-[#B88E3D]/35 pl-5">
                  <div
                    className="font-black text-[#1A1917] leading-none mb-1.5"
                    style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(2rem, 4vw, 3.5rem)" }}
                  >
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-[#5E5950] text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 3. PUBLICITY CAMPAIGNS SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const PublicityCampaignCard: React.FC<{
  campaign: CampaignItem;
  index: number;
  onSelect: (campaign: CampaignItem) => void;
}> = ({ campaign, index, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`View ${campaign.title} (${campaign.year}) — ${campaign.description}`}
      className="relative rounded-2xl overflow-hidden cursor-pointer marble-card-elevated border border-[#B88E3D]/25 hover:border-[#B88E3D]/65 group transition-colors duration-300"
      initial={{ opacity: 0, y: 28 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={() => onSelect(campaign)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(campaign);
        }
      }}
      whileHover={{ y: -6 }}
    >
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "4/5" }}>
        <motion.img
          src={campaign.img}
          alt={`${campaign.title} (${campaign.year}) — ${campaign.description}`}
          width={campaign.width}
          height={campaign.height}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
          animate={{ scale: hovered ? 1.07 : 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end">
          <span className="text-xs font-bold tracking-widest uppercase mb-1.5">
            <Gold3DText tier="label-light">{campaign.year}</Gold3DText>
          </span>
          <h3
            className="font-black text-white leading-tight mb-2"
            style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(1.75rem, 3vw, 2.4rem)" }}
          >
            {campaign.title}
          </h3>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-medium line-clamp-2">
            {campaign.description}
          </p>
        </div>

        <motion.div
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center gold-metallic-btn border"
          animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.6 }}
          transition={{ duration: 0.3 }}
        >
          <ArrowUpRight className="w-4 h-4 text-[#1A1917]" />
        </motion.div>
      </div>
    </motion.div>
  );
};

function PublicityCampaigns() {
  const [selected, setSelected] = useState<CampaignItem | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    if (selected) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected]);

  return (
    <section id="publicity" className="relative py-28 lg:py-44 marble-gallery">
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <SectionLabel label="02 — PUBLICITY CAMPAIGNS" />

        <div className="flex flex-col lg:flex-row items-start justify-between gap-8 mb-14 lg:mb-20">
          <div>
            <h2
              data-kintsugi-occlude
              className="w-fit font-black leading-[0.88] tracking-tight text-[#1A1917]"
              style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(2.8rem, 6vw, 5.5rem)" }}
            >
              FILM PUBLICITY<br />
              <Gold3DText tier="display">ARCHIVE</Gold3DText>
            </h2>
          </div>
          <p data-kintsugi-occlude className="text-[#4A4742] text-lg leading-relaxed max-w-md lg:self-end">
            A dedicated film marketing design archive of theatrical movie posters and visual publicity campaigns crafted for feature films.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {PUBLICITY_CAMPAIGNS.map((campaign, i) => (
            <PublicityCampaignCard
              key={campaign.id}
              campaign={campaign}
              index={i}
              onSelect={setSelected}
            />
          ))}
        </div>
      </div>

      {/* Clean Fullscreen Modal Preview */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-[#14120F]/92 backdrop-blur-md cursor-pointer"
              onClick={() => setSelected(null)}
            />
            <Magnetic
              strength={7}
              halo={14}
              className="absolute top-6 right-6 z-20 inline-flex"
            >
              <button
                onClick={() => setSelected(null)}
                className="w-11 h-11 rounded-full gold-metallic-btn border flex items-center justify-center text-[#1A1917] transition-all duration-200 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </Magnetic>

            <motion.div
              className="relative z-10 flex flex-col items-center justify-center max-w-5xl max-h-[90vh] pointer-events-none"
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="overflow-hidden rounded-2xl shadow-2xl max-h-[80vh] border border-[#DFC078]/35 pointer-events-auto">
                <img
                  src={selected.img}
                  alt={`${selected.title} (${selected.year}) — ${selected.description}`}
                  width={selected.width}
                  height={selected.height}
                  decoding="async"
                  className="w-auto h-auto max-h-[80vh] object-contain block mx-auto"
                />
              </div>
              <h3
                className="font-black text-white mt-4 text-center tracking-wide pointer-events-auto"
                style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)" }}
              >
                {selected.title}
              </h3>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 4. SOCIAL MEDIA CAMPAIGNS SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function SocialMediaCampaigns() {
  const [activeCarouselIndex, setActiveCarouselIndex] = useState<{ [key: number]: number }>({});

  const nextSlide = (id: number, len: number) => {
    setActiveCarouselIndex(prev => ({ ...prev, [id]: ((prev[id] || 0) + 1) % len }));
  };

  const prevSlide = (id: number, len: number) => {
    setActiveCarouselIndex(prev => ({ ...prev, [id]: ((prev[id] || 0) - 1 + len) % len }));
  };

  return (
    <section id="campaigns" className="py-28 lg:py-44 marble-gallery relative">
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <SectionLabel label="03 — SOCIAL MEDIA CAMPAIGNS" />

        <div className="flex flex-col lg:flex-row items-start justify-between gap-8 mb-14 lg:mb-20">
          <div>
            <h2
              data-kintsugi-occlude
              className="w-fit font-black leading-[0.88] tracking-tight text-[#1A1917]"
              style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(2.8rem, 6vw, 5.5rem)" }}
            >
              SOCIAL MEDIA<br />
              <Gold3DText tier="display">CAMPAIGNS</Gold3DText>
            </h2>
          </div>
          <p data-kintsugi-occlude className="text-[#4A4742] text-lg leading-relaxed max-w-md lg:self-end">
            A curated showcase of comprehensive social media campaigns and digital strategies designed for leading film production houses, networking apps, and educational institutions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {SOCIAL_MEDIA_CAMPAIGNS.map((brandItem, i) => {
            const currentSlide = activeCarouselIndex[brandItem.id] || 0;
            const activeImage = brandItem.images[currentSlide] || brandItem.images[0];

            return (
              <motion.div
                key={brandItem.id}
                className="marble-card-elevated border border-[#B88E3D]/25 rounded-3xl p-6 lg:p-8 flex flex-col justify-between group overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ borderColor: "rgba(184, 142, 61, 0.62)" }}
              >
                <div>
                  {/* Clean Brand Header */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-[#1A1917] leading-snug tracking-wide mb-1.5">
                      {brandItem.brand}
                    </h3>
                    <span className="text-xs font-semibold uppercase tracking-widest">
                      <Gold3DText tier="label">{brandItem.type}</Gold3DText>
                    </span>
                  </div>
                </div>

                {/* Interactive Carousel */}
                <div className="bg-[#EFECE4]/75 border border-[#B88E3D]/20 rounded-2xl p-4 overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#5E5950] tracking-wider uppercase">
                      Campaign Showcase
                    </span>
                    <div className="flex items-center gap-1">
                      <Magnetic strength={5} halo={4}>
                        <button
                          onClick={() => prevSlide(brandItem.id, brandItem.images.length)}
                          className="p-1.5 rounded-lg gold-metallic-btn border text-[#1A1917] transition-all duration-200 cursor-pointer"
                          aria-label="Previous slide"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      </Magnetic>
                      <span className="text-xs text-[#5E5950] px-2 font-mono">
                        {currentSlide + 1} / {brandItem.images.length}
                      </span>
                      <Magnetic strength={5} halo={4}>
                        <button
                          onClick={() => nextSlide(brandItem.id, brandItem.images.length)}
                          className="p-1.5 rounded-lg gold-metallic-btn border text-[#1A1917] transition-all duration-200 cursor-pointer"
                          aria-label="Next slide"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </Magnetic>
                    </div>
                  </div>

                  <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#E5E0D5] border border-[#B88E3D]/15 group/carousel" style={{ aspectRatio: "4/5" }}>
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentSlide}
                        src={activeImage}
                        alt={`${brandItem.brand} (${brandItem.type}) social media campaign creative ${currentSlide + 1} of ${brandItem.images.length}`}
                        width={brandItem.width}
                        height={brandItem.height}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/carousel:scale-1.05"
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                      />
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 4. FAN ARTS SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const FanArtCard: React.FC<{
  art: FanArtItem;
  index: number;
  onSelect: (art: FanArtItem) => void;
}> = ({ art, index, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`View ${art.title} concept poster fan art`}
      className="relative rounded-2xl overflow-hidden cursor-pointer marble-card-elevated border border-[#B88E3D]/25 hover:border-[#B88E3D]/65 group transition-colors duration-300"
      initial={{ opacity: 0, y: 28 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={() => onSelect(art)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(art);
        }
      }}
      whileHover={{ y: -6 }}
    >
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "4/5" }}>
        <motion.img
          src={art.img}
          alt={`${art.title} concept poster fan art`}
          width={art.width}
          height={art.height}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
          animate={{ scale: hovered ? 1.07 : 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/18 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end">
          <h3
            className="font-black text-white leading-tight"
            style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(1.75rem, 3vw, 2.4rem)" }}
          >
            {art.title}
          </h3>
        </div>

        <motion.div
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center gold-metallic-btn border"
          animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.6 }}
          transition={{ duration: 0.3 }}
        >
          <ArrowUpRight className="w-4 h-4 text-[#1A1917]" />
        </motion.div>
      </div>
    </motion.div>
  );
};

function FanArts() {
  const [selected, setSelected] = useState<FanArtItem | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    if (selected) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected]);

  return (
    <section id="fan-arts" className="relative py-28 lg:py-44 marble-gallery">
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <SectionLabel label="04 — FAN ARTS" />

        <div className="flex flex-col lg:flex-row items-start justify-between gap-8 mb-14 lg:mb-20">
          <div>
            <h2
              data-kintsugi-occlude
              className="w-fit font-black leading-[0.88] tracking-tight text-[#1A1917]"
              style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(2.8rem, 6vw, 5.5rem)" }}
            >
              FAN<br />
              <Gold3DText tier="display">ARTS</Gold3DText>
            </h2>
          </div>
          <p data-kintsugi-occlude className="text-[#4A4742] text-lg leading-relaxed max-w-md lg:self-end">
            A curated collection of personal fan art projects, concept posters, and creative explorations inspired by cinema, pop culture, and digital illustration.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {FAN_ARTS.map((art, i) => (
            <FanArtCard
              key={art.id}
              art={art}
              index={i}
              onSelect={setSelected}
            />
          ))}
        </div>
      </div>

      {/* Clean Fullscreen Modal Preview */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-[#14120F]/92 backdrop-blur-md cursor-pointer"
              onClick={() => setSelected(null)}
            />
            <Magnetic
              strength={7}
              halo={14}
              className="absolute top-6 right-6 z-20 inline-flex"
            >
              <button
                onClick={() => setSelected(null)}
                className="w-11 h-11 rounded-full gold-metallic-btn border flex items-center justify-center text-[#1A1917] transition-all duration-200 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </Magnetic>

            <motion.div
              className="relative z-10 flex flex-col items-center justify-center max-w-5xl max-h-[90vh] pointer-events-none"
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="overflow-hidden rounded-2xl shadow-2xl max-h-[80vh] border border-[#DFC078]/35 pointer-events-auto">
                <img
                  src={selected.img}
                  alt={`${selected.title} concept poster fan art`}
                  width={selected.width}
                  height={selected.height}
                  decoding="async"
                  className="w-auto h-auto max-h-[80vh] object-contain block mx-auto"
                />
              </div>
              <h3
                className="font-black text-white mt-4 text-center tracking-wide pointer-events-auto"
                style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)" }}
              >
                {selected.title}
              </h3>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 5. SKILLS SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function Skills() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="skills" ref={ref} className="py-28 lg:py-44 marble-ivory relative overflow-hidden">
      {/* Soft architectural studio lighting and subtle mineral grid */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#C69E49]/[0.05] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#C69E49]/[0.04] rounded-full blur-[120px] pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(to right, #8A6723 1px, transparent 1px), linear-gradient(to bottom, #8A6723 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Editorial Heading & Philosophy */}
          <div className="lg:col-span-5 lg:sticky lg:top-36">
            <SectionLabel label="05 — SKILLS" />
            <h2
              data-kintsugi-occlude
              className="w-fit font-black leading-[0.88] tracking-tight text-[#1A1917] mb-6"
              style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(2.8rem, 6vw, 5.5rem)" }}
            >
              EXPERTISE &<br />
              <Gold3DText tier="display">CRAFT</Gold3DText>
            </h2>
            <p data-kintsugi-occlude className="text-[#4A4742] text-lg leading-relaxed max-w-md">
              Specialized tools and creative methodologies honed across industry-leading Adobe design software, interactive UI/UX environments, and visual storytelling disciplines.
            </p>
          </div>

          {/* Right Column: Staggered Marble Panels Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8 items-start">
            {SKILL_GROUPS.map((group, gIdx) => (
              <motion.div
                key={group.category}
                initial={{ opacity: 0, y: 28 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: gIdx * 0.12, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{
                  y: -6,
                  rotate: gIdx % 2 === 0 ? 1 : -1,
                  boxShadow: "0 22px 44px -14px rgba(42, 33, 18, 0.18)",
                }}
                className={`marble-panel border border-[#B88E3D]/28 hover:border-[#B88E3D]/65 rounded-3xl p-7 sm:p-8 transition-all duration-300 relative overflow-hidden group ${gIdx % 2 === 1 ? "sm:mt-12" : ""
                  }`}
              >
                {/* Delicate Kintsugi gold corner accent */}
                <KintsugiSeam
                  variant="corner"
                  className="absolute -top-3 -right-3 w-28 opacity-45"
                />

                {/* Large category title */}
                <h3
                  className="font-black leading-tight mb-2 tracking-wide relative z-10"
                  style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(1.75rem, 3vw, 2.3rem)" }}
                >
                  <Gold3DText tier="subheading">{group.category}</Gold3DText>
                </h3>

                {/* Short one-line description */}
                <p className="text-xs sm:text-sm text-[#5E5950] leading-relaxed mb-5 relative z-10">
                  {group.description}
                </p>

                {/* Divider */}
                <div className="w-full h-px bg-[#B88E3D]/20 group-hover:bg-[#B88E3D]/45 transition-colors duration-300 mb-6" />

                {/* Skill chips */}
                <div className="flex flex-wrap gap-2.5 relative z-10">
                  {group.skills.map((skill) => (
                    <motion.div
                      key={`${group.category}-${skill}`}
                      className="px-4.5 py-2.5 rounded-xl bg-[#FAF8F3]/92 border border-[#B88E3D]/25 text-xs sm:text-sm font-semibold text-[#1A1917] cursor-default transition-all duration-300 shadow-[0_2px_6px_rgba(42,33,18,0.05)]"
                      whileHover={{
                        y: -3,
                        scale: 1.03,
                        borderColor: "rgba(184, 142, 61, 0.68)",
                        backgroundColor: "#FFFFFF",
                        boxShadow: "0 8px 18px -6px rgba(138, 103, 35, 0.22)",
                      }}
                    >
                      {skill}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 6. EXPERIENCE SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function Experience() {
  const ref = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 72%", "end 62%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <section id="experience" ref={ref} className="relative py-28 lg:py-44 marble-experience overflow-hidden">
      <KintsugiSeam
        variant="corner"
        className="absolute bottom-6 left-0 w-[320px] opacity-50 rotate-180"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <SectionLabel label="06 — EXPERIENCE" />

        <div className="grid lg:grid-cols-2 gap-14 lg:gap-24">
          <h2
            data-kintsugi-occlude
            className="w-fit h-fit font-black leading-[0.88] tracking-tight text-[#1A1917]"
            style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(2.8rem, 6vw, 5.5rem)" }}
          >
            CAREER<br />
            <Gold3DText tier="display">TIMELINE</Gold3DText>
          </h2>

          <div ref={timelineRef} className="relative space-y-0">
            {/* Continuous Kintsugi timeline track + scroll-driven champagne-gold progress */}
            <div
              data-kintsugi-occlude
              aria-hidden="true"
              className="pointer-events-none absolute left-2 -translate-x-1/2 top-3.5 bottom-16 w-[2px] rounded-full bg-[#B88E3D]/20 overflow-hidden"
            >
              <motion.div
                className="w-full h-full origin-top rounded-full"
                style={{
                  scaleY: prefersReducedMotion ? 1 : smoothProgress,
                  background:
                    "linear-gradient(180deg, #9A7225 0%, #CFA652 55%, #F2DFAA 90%, #FFF5D2 100%)",
                  boxShadow: "0 0 8px rgba(184, 142, 61, 0.35)",
                }}
              />
            </div>

            {EXPERIENCE_TIMELINE.map((item, i) => (
              <motion.div
                key={item.company}
                className="flex gap-6 lg:gap-8"
                initial={{ opacity: 0, x: 24 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.2 + i * 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <div data-kintsugi-occlude className="relative z-10 w-4 flex flex-col items-center flex-shrink-0">
                  <motion.div
                    className="w-4 h-4 rounded-full mt-1.5 flex-shrink-0 ring-2 ring-[#FAF8F3]"
                    style={{
                      background: "linear-gradient(135deg, #F5E5B2 0%, #C69E49 55%, #84601E 100%)",
                      boxShadow: "0 0 12px rgba(184, 142, 61, 0.45), inset 0 1px 1px rgba(255,255,255,0.65)",
                    }}
                    initial={{ scale: 0 }}
                    animate={isInView ? { scale: 1 } : {}}
                    transition={{ delay: 0.3 + i * 0.2, duration: 0.4 }}
                  />
                </div>

                <div data-kintsugi-occlude className="pb-16">
                  <div className="text-xs font-bold tracking-[0.18em] uppercase mb-2">
                    <Gold3DText tier="label">{item.period}</Gold3DText>
                  </div>
                  <h3
                    className="font-black text-[#1A1917] mb-1"
                    style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)" }}
                  >
                    {item.company}
                  </h3>
                  <p className="text-[#5E5950] font-medium text-base mb-4">{item.role}</p>
                  <p className="text-[#3E3B36] text-sm sm:text-base leading-relaxed mb-6">
                    {item.descriptionPlaceholder}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.highlights.map((h) => (
                      <span
                        key={h}
                        className="text-xs font-semibold px-3.5 py-1.5 bg-[#FAF8F3]/85 border border-[#B88E3D]/25 rounded-full text-[#4A4742] shadow-[0_1px_4px_rgba(42,33,18,0.05)]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 7. CONTACT SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function Contact() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="contact" ref={ref} className="relative py-28 lg:py-44 marble-contact overflow-hidden">
      <div
        className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none select-none"
        aria-hidden
      >
        <span
          className="font-black whitespace-nowrap"
          style={{
            fontFamily: DISPLAY_FONT,
            fontSize: "clamp(8rem, 22vw, 20rem)",
            color: "rgba(140, 114, 62, 0.045)",
          }}
        >
          CONTACT
        </span>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <SectionLabel label="07 — CONTACT" />

        <div className="grid lg:grid-cols-2 gap-14 lg:gap-24 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2
              data-kintsugi-occlude
              className="w-fit font-black leading-[0.88] tracking-tight text-[#1A1917] mb-8"
              style={{ fontFamily: DISPLAY_FONT, fontSize: "clamp(2.4rem, 5vw, 5rem)" }}
            >
              LET'S CREATE<br />
              SOMETHING<br />
              <Gold3DText tier="display">MEMORABLE.</Gold3DText>
            </h2>
            <p data-kintsugi-occlude className="text-[#4A4742] text-lg leading-relaxed">
              Open to theatrical film publicity campaigns, movie poster design, brand identity systems, UI/UX design, motion graphics, and creative collaborations. Let's make every frame extraordinary.
            </p>
          </motion.div>

          {/* Right Side: Polished Marble & Gold Contact Card */}
          <motion.div
            className="marble-panel border border-[#B88E3D]/30 rounded-3xl p-6 min-[360px]:p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden"
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <KintsugiSeam
              variant="corner"
              className="absolute -top-4 -right-4 w-36 opacity-45"
            />
            <div className="mb-6 sm:mb-10 relative z-10">
              <span className="text-xs font-mono font-bold tracking-[0.2em] uppercase block mb-2">
                <Gold3DText tier="label">GET IN TOUCH</Gold3DText>
              </span>
              <p className="text-sm sm:text-base text-[#5E5950] leading-relaxed">
                Feel free to reach out through any of the platforms below.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 relative z-10">
              {[
                {
                  platform: "LinkedIn",
                  url: "https://www.linkedin.com/in/sushanth-sapare/",
                  Icon: Linkedin,
                },
                {
                  platform: "Behance",
                  url: "https://www.behance.net/sushanthsapare",
                  Icon: ExternalLink,
                },
                {
                  platform: "Instagram",
                  url: "https://www.instagram.com/sushhaaanthh/",
                  Icon: Instagram,
                },
                {
                  platform: "Email",
                  url: "mailto:sushanthsapare@gmail.com",
                  Icon: Mail,
                },
              ].map(({ platform, url, Icon }) => (
                <Magnetic
                  key={platform}
                  strength={9}
                  halo={7}
                  className="flex w-full h-full"
                  innerClassName="flex w-full h-full"
                >
                  <motion.a
                    href={url}
                    target={url.startsWith("http") ? "_blank" : undefined}
                    rel={url.startsWith("http") ? "noopener noreferrer" : undefined}
                    aria-label={
                      url.startsWith("http")
                        ? `Connect with Sushanth Sapare on ${platform} (opens in a new tab)`
                        : `Email Sushanth Sapare at sushanthsapare@gmail.com`
                    }
                    className="group w-full h-full p-3.5 min-[390px]:p-4 sm:p-5 gold-metallic-btn border rounded-2xl grid grid-cols-[1fr_auto] sm:flex sm:items-center sm:justify-between gap-y-3 sm:gap-3 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B88E3D]/55"
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="contents sm:flex sm:items-center sm:gap-3.5">
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#FAF8F3]/40 border border-[#6E4F16]/25 group-hover:bg-[#FAF8F3]/65 group-hover:border-[#6E4F16]/45 flex items-center justify-center text-[#1A1917] transition-colors duration-300 shadow-xs flex-shrink-0">
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <span className="col-span-2 sm:col-span-1 order-3 sm:order-none text-[13px] min-[390px]:text-sm sm:text-base font-bold text-[#1A1917] tracking-wide whitespace-nowrap">
                        {platform}
                      </span>
                    </div>

                    <ArrowUpRight className="order-2 sm:order-none self-start sm:self-center w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1A1917]/70 group-hover:text-[#1A1917] transition-colors duration-300 flex-shrink-0" />
                  </motion.a>
                </Magnetic>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 8. FOOTER SECTION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-[#B88E3D]/25 marble-ivory py-12">
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-6">
        <Magnetic strength={5} halo={10}>
          <a
            href="#home"
            aria-label="Back to top — Sushanth Sapare"
            data-kintsugi-occlude
            data-kintsugi-radius="999"
            onClick={(e) => { e.preventDefault(); scrollToTop(); }}
            className="flex items-center"
          >
            <img
              src="/icons/ss-icon-photo.webp"
              alt="Sushanth Sapare monogram"
              width={256}
              height={256}
              loading="lazy"
              decoding="async"
              className="h-8 sm:h-9 w-auto object-contain rounded-full ring-1 ring-[#B88E3D]/45 shadow-sm"
            />
          </a>
        </Magnetic>

        <p data-kintsugi-occlude className="text-[#5E5950] text-sm text-center">
          © 2027 | Sushanth Sapare
        </p>

        <Magnetic strength={8} halo={10}>
          <button
            onClick={scrollToTop}
            className="px-4 py-2 rounded-full marble-panel border border-[#B88E3D]/30 hover:border-[#B88E3D]/70 text-xs text-[#1A1917] font-medium transition-all duration-300 flex items-center gap-1.5"
          >
            Back to Top ↑
          </button>
        </Magnetic>
      </div>
    </footer>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// MAIN APP COMPONENT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  return (
    <div className="marble-hero text-[#1A1917] min-h-screen overflow-x-hidden" style={{ fontFamily: "'Manrope', sans-serif" }}>
      {!introDone && <KintsugiPreloader onComplete={handleIntroComplete} />}
      <CustomCursor />
      <ScrollProgress />
      <GrainOverlay />
      <Nav />
      <main id="main-content">
        <Hero hideHeading={!introDone} />
        <KintsugiSeam variant="divider" className="-my-4 z-[1]" />
        <About />
        <KintsugiSeam variant="divider" className="-my-4 z-[1]" />
        <PublicityCampaigns />
        <SocialMediaCampaigns />
        <FanArts />
        <KintsugiSeam variant="divider" className="-my-4 z-[1]" />
        <Skills />
        <Experience />
        <KintsugiSeam variant="divider" className="-my-4 z-[1]" />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
