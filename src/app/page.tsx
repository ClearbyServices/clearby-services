"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { LampContainer } from "@/components/ui/lamp";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import NumberTicker from "@/components/NumberTicker";
import { supabase } from "@/lib/supabaseClient";

interface ServiceCategoryCard {
  key: string;
  title: string;
  tagline: string;
  desc: string;
  href: string;
  disciplines: string[];
}

const CORE_SIX_CATEGORIES: ServiceCategoryCard[] = [
  {
    key: "digital-marketing",
    title: "Digital Marketing",
    tagline: "A steady flow of relevant visitors and conversations",
    desc: "Get discovered by the right customers through search, social media and content, including visibility in AI-powered answer engines.",
    href: "/services?category=Digital%20Marketing",
    disciplines: [
      "SEO, AEO & GEO",
      "Social Media Marketing",
      "Influencer Marketing",
      "Content Marketing",
    ],
  },
  {
    key: "performance-marketing",
    title: "Performance Marketing",
    tagline: "Clearer visibility into where enquiries come from.",
    desc: "Campaigns across Google, Meta, LinkedIn, YouTube, email, SMS and WhatsApp, planned around the enquiries you want and tracked so you can see what’s working.",
    href: "/services?category=Performance%20Marketing%20%26%20Lead%20Generation",
    disciplines: [
      "Google & Meta Ads",
      "LinkedIn & YouTube Ads",
      "Email, SMS & WhatsApp",
      "Voice & Call Marketing",
    ],
  },
  {
    key: "ai-solutions",
    title: "AI Solutions",
    tagline: "Faster follow-up and faster content production, with people reviewing the work.",
    desc: "Practical AI for customer communication and content: calling in three languages, personalised video, voice-overs, graphics and written content.",
    href: "/services#ai-solutions",
    disciplines: [
      "AI Calling (EN, HI, MR)",
      "AI Video",
      "AI Voice Over",
      "AI Graphics & Content",
    ],
  },
  {
    key: "business-consulting",
    title: "Business Consulting",
    tagline: "A clear plan before you spend.",
    desc: "Hands-on guidance for founders and owners: setting up, planning growth, and shaping a marketing strategy that fits your budget and goals.",
    href: "/services?category=Business%20Consulting",
    disciplines: [
      "Business Setup",
      "Business Growth",
      "Marketing Strategy",
      "Brand Strategy",
    ],
  },
  {
    key: "branding-design",
    title: "Branding & Design",
    tagline: "A consistent look at every touchpoint.",
    desc: "Logos, identity, brochures, visiting cards, company profiles and marketing material, designed and printed to a consistent standard.",
    href: "/services?category=Branding%20%26%20Design",
    disciplines: [
      "Logo & Brand Identity",
      "Visiting Cards",
      "Brochures",
      "Banners & Hoardings",
    ],
  },
  {
    key: "technology-development",
    title: "Web & Software",
    tagline: "Systems that support your campaigns.",
    desc: "Business websites, e-commerce stores, mobile apps and custom software built to support your marketing and operations instead of holding them back.",
    href: "/services?category=Technology%20%26%20Development",
    disciplines: [
      "Website Design",
      "E-commerce",
      "Mobile Apps",
      "Custom Software",
    ],
  },
];

function matchCategoryKey(category: string): string {
  const c = category.toLowerCase();
  if (c.includes("performance") || c.includes("lead")) return "performance-marketing";
  if (c.includes("ai") || c.includes("automation")) return "ai-solutions";
  if (c.includes("consult") || c.includes("setup")) return "business-consulting";
  if (c.includes("brand") || c.includes("design") || c.includes("print")) return "branding-design";
  if (c.includes("tech") || c.includes("dev") || c.includes("web") || c.includes("software")) {
    return "technology-development";
  }
  return "digital-marketing";
}

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [serviceCards, setServiceCards] = useState<ServiceCategoryCard[]>(CORE_SIX_CATEGORIES);
  const [darkMode, setDarkMode] = useState(true);

  const typewriterWords = [
    "Digital Marketing",
    "AI Calling Solutions",
    "Performance Ads",
    "Web & Software",
    "Business Consulting",
  ];
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(130);

  useEffect(() => {
    const syncTheme = () => {
      setDarkMode(document.documentElement.classList.contains("dark"));
    };
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const fullText = typewriterWords[currentWordIndex];

    const handleTyping = () => {
      if (!isDeleting) {
        setCurrentText(fullText.substring(0, currentText.length + 1));
        if (currentText === fullText) {
          setTimeout(() => setIsDeleting(true), 2000);
          setTypingSpeed(80);
        }
      } else {
        setCurrentText(fullText.substring(0, currentText.length - 1));
        if (currentText === "") {
          setIsDeleting(false);
          setCurrentWordIndex((prev) => (prev + 1) % typewriterWords.length);
          setTypingSpeed(130);
        }
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentWordIndex, typingSpeed]);

  useEffect(() => {
    let active = true;

    async function loadDynamicCategories() {
      const { data, error } = await supabase
        .from("services")
        .select("slug, title, sub_menu, category, intro_paragraphs, menu_order")
        .order("menu_order", { ascending: true });

      if (!active || error || !data || data.length === 0) return;

      const grouped = new Map<string, { categoryName: string; items: string[]; firstDesc?: string }>();

      for (const row of data) {
        const rawCat = (row.category || "").trim();
        const key = matchCategoryKey(rawCat || row.title || "");
        const label = (row.sub_menu || row.title || "").trim();
        const existing = grouped.get(key);
        if (!existing) {
          grouped.set(key, {
            categoryName: rawCat || key,
            items: label ? [label] : [],
            firstDesc: row.intro_paragraphs?.[0],
          });
        } else if (label && !existing.items.includes(label)) {
          existing.items.push(label);
        }
      }

      const merged = CORE_SIX_CATEGORIES.map((base) => {
        const live = grouped.get(base.key);
        if (!live || live.items.length === 0) return base;
        return {
          ...base,
          desc: live.firstDesc || base.desc,
          href: `/services?category=${encodeURIComponent(live.categoryName)}`,
          disciplines: live.items.slice(0, 4),
        };
      });

      setServiceCards(merged);
    }

    loadDynamicCategories();
    return () => {
      active = false;
    };
  }, []);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "What does Clearby Services do?",
      a: "We're a Pune-based agency offering digital marketing, performance marketing and lead generation, AI-powered calling and creative production, business consulting, branding and printing, and website and software development.",
    },
    {
      q: "Who do you work with?",
      a: "Startups, small and medium businesses, and established companies across various sectors looking for structured growth and efficient communication.",
    },
    {
      q: "Do I have to use all your services?",
      a: "No. Many businesses start with one service. Because the services are connected, it's straightforward to add others later as your needs grow.",
    },
    {
      q: "How do SEO, ads and social media work together?",
      a: "SEO builds long-term visibility, advertising delivers faster reach, and social media builds familiarity and engagement. We plan them together so each supports the others, and we explain which should lead for your specific goals.",
    },
    {
      q: "What is AEO and GEO, and do I need them?",
      a: "AEO (answer engine optimisation) and GEO (generative engine optimisation) help your content be understood and referenced by tools such as AI assistants and AI-generated search summaries. Good structure, clear answers and strong credibility help. We'll tell you whether it's a priority for your business.",
    },
    {
      q: "How can AI calling be used, and is it suitable for my business?",
      a: "Typical uses include following up on enquiries, appointment reminders, surveys and answering common questions, in English, Hindi or Marathi. We'll assess whether your use case suits AI calling and how human handover would work.",
    },
    {
      q: "How much does it cost?",
      a: "Costs depend on the services, scope and duration. After a short conversation about your goals we provide a recommended scope and quotation based on fixed packages or project requirements.",
    },
    {
      q: "How do I get started?",
      a: "Book a free consultation using our contact form or call us directly. We'll discuss your goals and suggest where to begin.",
    },
  ];

  return (
    <main
      id="main-content"
      className="flex flex-col w-full bg-[var(--bg-primary)] text-[var(--text-body)] overflow-x-hidden font-sans transition-colors duration-300 min-h-screen"
    >
      <style jsx global>{`
        .landing-hero {
          position: relative;
          background: radial-gradient(
              ellipse 80% 60% at 50% -10%,
              color-mix(in srgb, var(--accent-action) 9%, transparent) 0%,
              color-mix(in srgb, var(--text-primary) 3%, transparent) 55%,
              transparent 100%
            ),
            var(--bg-primary);
        }

        :root {
          --surface-elevated: var(--card-bg);
          --accent-ink: #0369a1;
        }

        .dark {
          --accent-ink: var(--accent-action);
        }

        .typewriter-cursor {
          display: inline-block;
          width: 2.5px;
          height: 1.05em;
          background-color: var(--accent-ink);
          margin-left: 2px;
          animation: blink 0.7s infinite;
          vertical-align: -0.08em;
        }

        @keyframes blink {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }
      `}</style>

      {/* 1. HERO SECTION */}
      <section className="landing-hero py-16 sm:py-24 overflow-hidden flex items-center min-h-[82vh] relative">
        <div
          aria-hidden="true"
          className="absolute top-1/4 right-1/4 w-96 h-96 bg-[var(--accent-action)]/10 rounded-full blur-[120px] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-[var(--text-primary)]/5 rounded-full blur-[100px] pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
          {/* LEFT COLUMN */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-7 flex flex-col items-start text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-color)] text-[var(--text-primary)] mb-5 shadow-sm">
              <span
                className="flex h-2 w-2 rounded-full bg-[var(--accent-ink)] animate-pulse"
                aria-hidden="true"
              />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                Connected Marketing &amp; AI Communication
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.15] mb-5">
              <span className="text-[var(--text-primary)] pr-2">
                AI-powered digital agency in Pune that speaks your customers&apos; language:
              </span>
              <span className="text-[var(--accent-ink)] inline-block min-w-[20px] mt-2 lg:mt-0">
                {currentText}
              </span>
              <span className="typewriter-cursor" aria-hidden="true" />
            </h1>

            <p className="text-[var(--text-body)] text-base md:text-lg mb-8 max-w-xl leading-relaxed font-medium">
              Clearby Services is a digital marketing and business growth agency in Pune. We combine
              SEO, advertising and social media with AI calling in English, Hindi and Marathi, plus
              design, content and consulting, so your marketing works as one plan, not a set of
              disconnected tasks.
            </p>

            <div className="flex flex-wrap gap-4 items-center mb-10 w-full">
              <Link
                href="/contact"
                className="bg-[var(--accent-action)] text-white font-bold py-4 px-8 rounded-2xl shadow-md hover:opacity-95 hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300 text-sm flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] focus-visible:ring-offset-2"
              >
                <span>Book a Free Consultation</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/services#ai-solutions"
                className="bg-[var(--surface-elevated)] hover:border-[var(--accent-ink)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold py-4 px-8 rounded-2xl transition-all duration-300 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
              >
                Services <span className="sr-only">and AI Solutions</span>
              </Link>
            </div>

            <div className="flex items-center gap-4 bg-[var(--surface-elevated)] px-6 py-4 rounded-2xl border border-[var(--border-color)] shadow-sm">
              <div className="flex -space-x-3" aria-hidden="true">
                {[12, 32, 44].map((id) => (
                  <img
                    key={id}
                    src={`https://i.pravatar.cc/150?u=${id}`}
                    alt=""
                    className="w-8 h-8 rounded-full border-2 border-[var(--bg-primary)]"
                  />
                ))}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-0.5">
                  Trusted by Local &amp; Global Brands
                </span>
                <span className="text-[11px] text-[var(--text-body)] opacity-90">
                  Accepting new projects this month.
                </span>
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-5 relative flex justify-center items-center w-full mt-8 lg:mt-0 h-full min-h-[380px]"
          >
            <motion.div
              animate={{ y: [-12, 12, -12] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="relative z-20 flex items-center justify-center w-full max-w-sm lg:max-w-md aspect-square group"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-[var(--accent-action)]/25 animate-[spin_10s_linear_infinite]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full border border-[var(--text-primary)]/10 animate-[spin_15s_linear_infinite_reverse]"
              />

              <div className="relative w-3/4 h-3/4 bg-[var(--surface-elevated)] rounded-full p-10 sm:p-12 border border-[var(--border-color)] shadow-xl flex items-center justify-center overflow-hidden group-hover:border-[var(--accent-ink)]/50 transition-colors duration-500">
                <img
                  src={darkMode ? "/Dark-favcon.png" : "/light-favcon.png"}
                  alt="Clearby Services"
                  className="w-full h-full object-contain"
                />
              </div>

              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 1 }}
                className="absolute top-6 sm:top-10 -right-2 sm:-right-4 bg-[var(--surface-elevated)] border border-[var(--border-color)] px-4 py-2 rounded-xl shadow-md"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Multilingual AI
                </span>
              </motion.div>

              <motion.div
                animate={{ y: [5, -5, 5] }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 2 }}
                className="absolute bottom-12 sm:bottom-16 -left-4 sm:-left-8 bg-[var(--surface-elevated)] border border-[var(--border-color)] px-4 py-2 rounded-xl shadow-md"
              >
                <span className="text-xs font-bold text-[var(--accent-ink)]">
                  Growth Partner
                </span>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 2. STATS BAR */}
      <section
        aria-label="Key agency metrics"
        className="w-full bg-[var(--surface-elevated)] text-[var(--text-primary)] py-16 border-y border-[var(--border-color)] transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: 80, suffix: "+", label: "Projects Delivered", decimals: 0 },
            { value: 50, suffix: "+", label: "Clients Worldwide", decimals: 0 },
            { value: 4.9, suffix: "", label: "Client Rating", decimals: 1 },
            { value: 24, suffix: " hrs", label: "Response Time", decimals: 0 },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-4xl md:text-6xl font-bold tracking-tight text-[var(--text-primary)] mb-2">
                <NumberTicker
                  value={stat.value}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                />
              </p>
              <p className="text-xs uppercase tracking-widest text-[var(--text-body)] opacity-90 font-bold">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. CORE SERVICES GRID (DYNAMIC 6 CATEGORIES) */}
      <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)] transition-colors">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <span className="text-xs font-bold text-[var(--accent-ink)] tracking-widest uppercase mb-3 block">
            Digital Marketing Services in Pune for Business Growth
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--text-primary)] mb-4">
            Everything your business needs to grow, in one place
          </h2>
          <p className="text-[var(--text-body)] text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Choose a starting point. Many clients begin with one service and add others as their
            needs grow.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {serviceCards.map((srv, idx) => (
            <motion.div
              key={srv.key}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="bg-[var(--surface-elevated)] p-8 border border-[var(--border-color)] shadow-sm hover:shadow-xl hover:border-[var(--accent-ink)] transition-all duration-300 rounded-3xl flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-center mb-6">
                  <span className="text-[10px] font-bold text-[var(--accent-ink)] tracking-widest uppercase bg-[var(--accent-action)]/12 px-3 py-1 rounded-full">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-3 group-hover:text-[var(--accent-ink)] transition-colors">
                  {srv.title}
                </h3>
                <p className="text-sm text-[var(--text-primary)] font-bold mb-3">{srv.tagline}</p>
                <p className="text-sm text-[var(--text-body)] opacity-90 mb-6 leading-relaxed">
                  {srv.desc}
                </p>

                <div className="border-t border-[var(--border-color)] pt-5 mb-6">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-body)] mb-3">
                    Key Solutions:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {srv.disciplines.map((disc) => (
                      <span
                        key={disc}
                        className="text-[11px] font-medium bg-[var(--bg-primary)] border border-[var(--border-color)] px-3 py-1 rounded-full text-[var(--text-body)]"
                      >
                        {disc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <Link
                href={srv.href}
                className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)] uppercase tracking-wider transition-colors inline-flex items-center gap-2 mt-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] rounded"
              >
                Explore {srv.title}{" "}
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-12">
          <Link
            href="/services"
            className="text-sm font-medium text-[var(--text-body)] hover:text-[var(--accent-ink)] underline underline-offset-4 transition-colors"
          >
            Looking for photography, video production or something else? View all services.
          </Link>
        </div>
      </section>

      {/* 4. WHY CHOOSE US & VALUE PROPOSITION */}
      <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[var(--surface-elevated)] border-y border-[var(--border-color)] transition-colors">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-xs font-bold text-[var(--accent-ink)] tracking-widest uppercase mb-3 block">
              VALUE PROPOSITION
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--text-primary)] mb-6 leading-tight">
              One team, a connected plan
            </h2>
            <p className="text-[var(--text-body)] text-base mb-8 leading-relaxed">
              Many businesses end up coordinating a consultant, an ad agency, a designer, a printer
              and a technology vendor, each with a different brief. Clearby Services brings
              strategy, marketing, creative and AI-enabled communication into a single plan, so
              decisions made in one area support the others.
            </p>
            <div className="space-y-6 text-base text-[var(--text-body)]">
              {[
                {
                  title: "Strategy and execution together",
                  desc: "Planners are connected to delivery teams, so the plan doesn't get lost in hand-offs.",
                },
                {
                  title: "A broad range under one roof",
                  desc: "Marketing, AI, design, print, web and consulting from one Pune team.",
                },
                {
                  title: "AI where it genuinely helps",
                  desc: "AI calling in English, Hindi and Marathi and AI-assisted content, reviewed by people.",
                },
                {
                  title: "Practical and clear",
                  desc: "Plain-language plans, regular reviews and transparent reporting.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="border-b border-[var(--border-color)] pb-5 flex items-start gap-4 transition-colors hover:text-[var(--accent-ink)] group"
                >
                  <div
                    aria-hidden="true"
                    className="bg-[var(--accent-action)]/12 p-1 rounded-full shrink-0 group-hover:bg-[var(--accent-action)] transition-colors mt-1"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-ink)] group-hover:text-white" />
                  </div>
                  <div>
                    <span className="block font-bold text-[var(--text-primary)] mb-1 group-hover:text-[var(--accent-ink)]">
                      {item.title}
                    </span>
                    <span className="text-sm opacity-90">{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-[var(--bg-primary)] p-4 border border-[var(--border-color)] shadow-lg rounded-3xl overflow-hidden group"
          >
            <img
              src="/Why-Choose.png"
              alt="Clearby Services team collaborating on marketing and technology plans"
              className="w-full h-auto object-cover rounded-2xl transition-all duration-500"
            />
          </motion.div>
        </div>
      </section>

      {/* 5. ABOUT COMPANY */}
      <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)] transition-colors">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="bg-[var(--surface-elevated)] p-4 border border-[var(--border-color)] shadow-lg rounded-3xl overflow-hidden group order-2 lg:order-1">
            <img
              src="/About.jpeg"
              alt="Clearby Services office and growth consulting environment in Pune"
              className="w-full h-auto object-cover rounded-2xl transition-all duration-500"
            />
          </div>
          <div className="order-1 lg:order-2">
            <span className="text-xs font-bold text-[var(--accent-ink)] tracking-widest uppercase mb-3 block">
              ABOUT CLEARBY SERVICES
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--text-primary)] mb-6 leading-tight">
              Telling your unique story through smart automation
            </h2>
            <p className="text-[var(--text-body)] text-base md:text-lg leading-relaxed mb-8">
              At Clearby Services, we believe that every brand has a unique story - and we
              specialize in telling that story through innovative marketing strategies and powerful
              digital experiences. As a full-stack marketing and technology agency, we combine
              creative thinking, data-driven strategies, and smart automation to deliver measurable
              growth for businesses across industries.
            </p>

            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">Who We Work With:</h3>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[var(--accent-ink)] mt-2 shrink-0"
                />
                <p className="text-[var(--text-body)] text-sm">
                  <strong>Startups and new businesses:</strong> Help with setup, brand, a first
                  website and a simple marketing plan.
                </p>
              </li>
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[var(--accent-ink)] mt-2 shrink-0"
                />
                <p className="text-[var(--text-body)] text-sm">
                  <strong>Small and growing businesses:</strong> Consistent lead generation and
                  visibility without hiring a full in-house team.
                </p>
              </li>
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[var(--accent-ink)] mt-2 shrink-0"
                />
                <p className="text-[var(--text-body)] text-sm">
                  <strong>Established companies:</strong> Dedicated campaigns, AI-enabled
                  communication, content and creative at scale.
                </p>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6. HOW WE WORK (PROCESS) */}
      <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[var(--surface-elevated)] border-t border-[var(--border-color)] transition-colors">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <span className="text-xs font-bold text-[var(--accent-ink)] tracking-widest uppercase mb-3 block">
            HOW WE WORK
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--text-primary)] mb-4">
            A simple, transparent way to start
          </h2>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[
            { step: "01", title: "Understand", desc: "We learn about your business, customers and goals." },
            { step: "02", title: "Assess", desc: "We review where you stand and what's realistic." },
            { step: "03", title: "Recommend", desc: "You get a clear plan and scope, with priorities." },
            { step: "04", title: "Deliver", desc: "We execute the agreed services and keep you updated." },
            { step: "05", title: "Review & Improve", desc: "We check results against your goals and adjust." },
          ].map((st) => (
            <motion.div
              key={st.step}
              whileHover={{ scale: 1.02 }}
              className="bg-[var(--bg-primary)] p-6 border border-[var(--border-color)] rounded-3xl relative flex flex-col shadow-sm hover:shadow-xl hover:border-[var(--accent-ink)] transition-all duration-300"
            >
              <span
                aria-hidden="true"
                className="text-4xl font-bold text-[var(--text-primary)]/20 absolute top-4 right-4 select-none"
              >
                {st.step}
              </span>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2 relative z-10 mt-6">
                {st.title}
              </h3>
              <p className="text-sm text-[var(--text-body)] leading-relaxed relative z-10">
                {st.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <section className="w-full py-24 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)] transition-colors">
        <div className="max-w-4xl mx-auto">
          <span className="text-xs font-bold text-[var(--accent-ink)] tracking-widest uppercase mb-3 block text-center">
            FAQ
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--text-primary)] text-center mb-16">
            Frequently Asked Questions
          </h2>

          <div className="space-y-2">
            {faqs.map((faq, idx) => {
              const panelId = `faq-panel-${idx}`;
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="border-b border-[var(--border-color)] last:border-b-0 group">
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full py-6 text-left flex justify-between items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] rounded"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                  >
                    <span
                      className={`text-base md:text-lg font-medium transition-colors duration-300 pr-8 ${
                        isOpen
                          ? "text-[var(--accent-ink)]"
                          : "text-[var(--text-primary)] group-hover:text-[var(--accent-ink)]"
                      }`}
                    >
                      {faq.q}
                    </span>

                    <div
                      aria-hidden="true"
                      className="relative w-4 h-4 flex items-center justify-center shrink-0"
                    >
                      <span
                        className={`absolute w-full h-[2px] rounded-full transition-colors duration-300 ${
                          isOpen
                            ? "bg-[var(--accent-ink)]"
                            : "bg-[var(--text-body)] group-hover:bg-[var(--accent-ink)]"
                        }`}
                      />
                      <span
                        className={`absolute w-full h-[2px] rounded-full transition-all duration-300 ${
                          isOpen
                            ? "bg-[var(--accent-ink)] rotate-0"
                            : "bg-[var(--text-body)] rotate-90 group-hover:bg-[var(--accent-ink)]"
                        }`}
                      />
                    </div>
                  </button>

                  <div
                    id={panelId}
                    className={`overflow-hidden transition-all duration-500 ease-in-out ${
                      isOpen ? "max-h-96 opacity-100 pb-6" : "max-h-0 opacity-0"
                    }`}
                  >
                    <p className="text-sm md:text-base text-[var(--text-body)] leading-relaxed pr-8">
                      {faq.a}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. FINAL BOTTOM CTA BANNER WITH LAMP EFFECT */}
      <LampContainer>
        <motion.div
          initial={{ opacity: 0.5, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            delay: 0.3,
            duration: 0.8,
            ease: "easeInOut",
          }}
          className="text-center max-w-4xl mx-auto px-4 relative z-50"
        >
          <span className="text-xs font-bold text-[var(--accent-ink)] tracking-widest uppercase block mb-4">
            Next Steps
          </span>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-[var(--text-primary)] mb-6 leading-tight">
            Let&apos;s work out the right starting point
          </h2>
          <p className="text-[var(--text-body)] text-base md:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Tell us what you&apos;re trying to achieve. We&apos;ll suggest which services make sense,
            what to prioritise, and what a realistic first step looks like.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Link
              href="/contact"
              className="bg-[var(--accent-action)] text-white font-bold py-4 px-10 rounded-full hover:opacity-95 transition-opacity text-sm shadow-md flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
            >
              Book a Free Consultation{" "}
              <ArrowRight
                className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                aria-hidden="true"
              />
            </Link>
            <a
              href="https://wa.me/919503184448"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-primary)] font-bold py-4 px-10 rounded-full hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] transition-colors text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
            >
              Message on WhatsApp
            </a>
          </div>
          <p className="text-[var(--text-body)] opacity-80 text-sm mt-4">
            Or call +91 9503184448 / 7020112146
          </p>
        </motion.div>
      </LampContainer>
    </main>
  );
}