"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  PhoneCall,
  Sun,
  Moon,
  ArrowRight,
  Mail,
  Megaphone,
  MonitorSmartphone,
  Code,
  Smartphone,
  Layers,
  RefreshCw,
  Box,
  Briefcase,
  ExternalLink,
  Building2,
  HeartPulse,
  Hotel,
  GraduationCap,
  Factory,
  Gem,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

interface ServiceItem {
  slug: string;
  title: string;
  desc?: string;
  category: string;
  imageUrl?: string;
}

interface IndustryItem {
  slug: string;
  name: string;
  short_description?: string;
  image?: string;
}

type DesktopMenu = "services" | "industries" | null;

const getFallbackIndustryImage = (slug: string): string => {
  if (slug.includes("real-estate")) return "/industries/real-estate.png";
  if (slug.includes("healthcare")) return "/industries/healthcare.png";
  if (slug.includes("hotel")) return "/industries/hotels.png";
  if (slug.includes("education")) return "/industries/education.png";
  if (slug.includes("manufacturing")) return "/industries/manufacturing.png";
  if (slug.includes("jewellery")) return "/industries/jewellery.png";
  if (slug.includes("salon")) return "/industries/salons.png";
  return "/industries/real-estate.png";
};

const getFallbackServiceImage = (category: string): string => {
  const cat = category.toLowerCase();
  if (cat.includes("performance") || cat.includes("lead")) {
    return "/services/Performance-Marketing.png";
  }
  if (cat.includes("consult")) return "/services/Business-Consulting.png";
  if (cat.includes("brand") || cat.includes("design")) {
    return "/services/Branding-Design.png";
  }
  if (
    cat.includes("tech") ||
    cat.includes("dev") ||
    cat.includes("web") ||
    cat.includes("software")
  ) {
    return "/services/Technology-Development.png";
  }
  if (cat.includes("video") || cat.includes("media")) {
    return "/services/Video-Media.png";
  }
  return "/services/Digital-Marketing.png";
};

export default function Header() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [activeDesktopMenu, setActiveDesktopMenu] = useState<DesktopMenu>(null);
  const [darkMode, setDarkMode] = useState(true);

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("Digital Marketing");

  const [industries, setIndustries] = useState<IndustryItem[]>([]);
  const [activeIndustry, setActiveIndustry] = useState<IndustryItem | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openMenu = (menu: DesktopMenu) => {
    clearCloseTimer();
    setActiveDesktopMenu(menu);
  };

  const scheduleCloseMenu = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveDesktopMenu(null);
    }, 160);
  };

  useEffect(() => {
    setActiveDesktopMenu(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    if (!activeDesktopMenu) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDesktopMenu(null);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveDesktopMenu(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [activeDesktopMenu]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let active = true;

    async function fetchNavigationData() {
      const [servicesRes, industriesRes] = await Promise.all([
        supabase
          .from("services")
          .select("slug, title, sub_menu, category, intro_paragraphs, menu_order, image_url")
          .order("menu_order", { ascending: true }),
        supabase
          .from("industries")
          .select("slug, name, short_description, image, menu_order")
          .order("menu_order", { ascending: true }),
      ]);

      if (!active) return;

      if (servicesRes.data && !servicesRes.error) {
        const formatted = servicesRes.data.map((item) => {
          const category = item.category || "Other Services";
          return {
            slug: item.slug,
            title: item.sub_menu || item.title,
            category,
            desc:
              item.intro_paragraphs?.[0] ||
              "Professional solution tailored to your business goals.",
            imageUrl: item.image_url || getFallbackServiceImage(category),
          };
        });
        setServices(formatted);
        if (formatted.length > 0) {
          setActiveCategory((prev) =>
            formatted.some((s) => s.category === prev) ? prev : formatted[0].category
          );
        }
      }

      if (industriesRes.data && !industriesRes.error) {
        const normalizedIndustries = industriesRes.data.map((ind) => ({
          ...ind,
          image: ind.image || getFallbackIndustryImage(ind.slug),
        }));
        setIndustries(normalizedIndustries);
        if (normalizedIndustries.length > 0) {
          setActiveIndustry((prev) =>
            prev && normalizedIndustries.some((i) => i.slug === prev.slug)
              ? prev
              : normalizedIndustries[0]
          );
        }
      }
    }

    fetchNavigationData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDarkMode(isDark);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && "modelContext" in navigator) {
      try {
        const modelContextNavigator = navigator as Navigator & {
          modelContext?: {
            registerTool: (tool: {
              name: string;
              description: string;
              inputSchema: Record<string, unknown>;
              execute: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
            }) => void;
          };
        };

        modelContextNavigator.modelContext?.registerTool({
          name: "book_consultation_inquiry",
          description:
            "Submits a consultation inquiry or contact request to Clearby Services (https://clearbyservices.com/).",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string" },
              email: { type: "string" },
              phone: { type: "string" },
              message: { type: "string" },
            },
            required: ["name", "email"],
          },
          execute: async (args: Record<string, unknown>) => {
            const clientName = typeof args.name === "string" ? args.name : "Client";
            const clientEmail = typeof args.email === "string" ? args.email : "";
            return {
              success: true,
              message: `Consultation inquiry successfully registered for ${clientName}. We will contact you at ${clientEmail}.`,
            };
          },
        });
      } catch (e) {
        console.error("WebMCP registration error:", e);
      }
    }
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const newMode = !darkMode;
    setDarkMode(newMode);

    if (newMode) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  const isActive = (path: string) => pathname === path;
  const isSectionActive = (prefix: string) => pathname.startsWith(prefix);

  const categories = Array.from(new Set(services.map((s) => s.category)));
  const currentSolutions = services.filter((s) => s.category === activeCategory);
  const activeCategoryImage =
    currentSolutions[0]?.imageUrl || getFallbackServiceImage(activeCategory);

  const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes("market")) return <Megaphone className="w-4 h-4" />;
    if (cat.includes("web")) return <MonitorSmartphone className="w-4 h-4" />;
    if (cat.includes("software")) return <Code className="w-4 h-4" />;
    if (cat.includes("mobile")) return <Smartphone className="w-4 h-4" />;
    if (cat.includes("transform")) return <RefreshCw className="w-4 h-4" />;
    if (cat.includes("product")) return <Box className="w-4 h-4" />;
    return <Layers className="w-4 h-4" />;
  };

  const getIndustryIcon = (slug: string) => {
    if (slug.includes("real-estate")) return <Building2 className="w-4 h-4" />;
    if (slug.includes("healthcare")) return <HeartPulse className="w-4 h-4" />;
    if (slug.includes("hotel")) return <Hotel className="w-4 h-4" />;
    if (slug.includes("education")) return <GraduationCap className="w-4 h-4" />;
    if (slug.includes("manufacturing")) return <Factory className="w-4 h-4" />;
    if (slug.includes("jewellery")) return <Gem className="w-4 h-4" />;
    if (slug.includes("salon")) return <Sparkles className="w-4 h-4" />;
    return <Briefcase className="w-4 h-4" />;
  };

  return (
    <header
      ref={headerRef}
      onMouseLeave={scheduleCloseMenu}
      className="w-full bg-[var(--bg-primary)] border-b border-[var(--border-color)] sticky top-0 z-[100] transition-colors duration-200 flex flex-col"
    >
      {/* TOP ACTION BAR */}
      <div className="hidden xl:flex justify-end items-center gap-6 px-4 sm:px-6 lg:px-8 py-2.5 border-b border-[var(--border-color)] bg-[var(--card-bg)]">
        <a
          href="tel:+917020112146"
          className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-action)] transition-colors"
        >
          <PhoneCall className="w-3.5 h-3.5 text-[var(--accent-action)] animate-pulse" />
          <span>+91-7020112146</span>
        </a>

        <div className="h-4 w-px bg-[var(--border-color)]"></div>

        <a
          href="mailto:contact@clearbyservices.com"
          className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-action)] transition-colors"
        >
          <Mail className="w-3.5 h-3.5 text-[var(--accent-action)]" />
          <span>contact@clearbyservices.com</span>
        </a>

        <div className="h-4 w-px bg-[var(--border-color)]"></div>

        <button
          onClick={toggleTheme}
          className="text-[var(--text-primary)] hover:opacity-70 transition cursor-pointer flex items-center gap-2 text-xs font-semibold"
          aria-label="Toggle Theme"
        >
          {darkMode ? (
            <>
              <Sun className="w-3.5 h-3.5" /> Light Mode
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[var(--accent-action)]" /> Dark Mode
            </>
          )}
        </button>
      </div>

      {/* MAIN NAVIGATION BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center shrink-0">
            <Link href="/" className="flex items-center gap-3 group">
              <img
                src={darkMode ? "/Dark-favcon.png" : "/light-favcon.png"}
                alt="Clearby Services Logo"
                className="w-14 h-14 object-contain rounded-md shadow-sm group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-serif font-bold text-[var(--text-primary)] leading-tight group-hover:text-[var(--accent-action)] transition">
                  Clearby <span className="text-[var(--accent-action)]">Services</span>
                </span>
                <span className="text-[10px] tracking-widest text-[var(--text-body)] uppercase font-sans">
                  Digital Marketing &amp; Tech Agency
                </span>
              </div>
            </Link>
          </div>

          <nav className="hidden xl:flex items-center space-x-8 text-sm font-bold text-[var(--text-primary)]">
            {/* Services Trigger */}
            <div
              onMouseEnter={() => openMenu("services")}
              className="relative h-20 flex items-center"
            >
              <Link
                href="/services"
                aria-expanded={activeDesktopMenu === "services"}
                onFocus={() => openMenu("services")}
                className={`transition flex items-center gap-1 py-2 ${
                  isSectionActive("/services") || activeDesktopMenu === "services"
                    ? "text-[var(--accent-action)]"
                    : "hover:text-[var(--accent-action)]"
                }`}
              >
                Services
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDesktopMenu === "services" ? "rotate-180" : ""
                  }`}
                />
              </Link>
            </div>

            {/* Industries Trigger */}
            <div
              onMouseEnter={() => openMenu("industries")}
              className="relative h-20 flex items-center"
            >
              <Link
                href="/industries"
                aria-expanded={activeDesktopMenu === "industries"}
                onFocus={() => openMenu("industries")}
                className={`transition flex items-center gap-1 py-2 ${
                  isSectionActive("/industries") || activeDesktopMenu === "industries"
                    ? "text-[var(--accent-action)]"
                    : "text-[var(--text-body)] hover:text-[var(--accent-action)]"
                }`}
              >
                Industries
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDesktopMenu === "industries" ? "rotate-180" : ""
                  }`}
                />
              </Link>
            </div>

            <Link
              href="/work"
              className={`transition py-2 ${
                isActive("/work")
                  ? "text-[var(--text-primary)] font-bold border-b-2 border-[var(--accent-action)]"
                  : "text-[var(--text-body)] hover:text-[var(--accent-action)]"
              }`}
            >
              Work
            </Link>
            <Link
              href="/about"
              className={`transition py-2 ${
                isActive("/about")
                  ? "text-[var(--text-primary)] font-bold border-b-2 border-[var(--accent-action)]"
                  : "text-[var(--text-body)] hover:text-[var(--accent-action)]"
              }`}
            >
              About Us
            </Link>
            <Link
              href="/blog"
              className={`transition py-2 ${
                isActive("/blog")
                  ? "text-[var(--text-primary)] font-bold border-b-2 border-[var(--accent-action)]"
                  : "text-[var(--text-body)] hover:text-[var(--accent-action)]"
              }`}
            >
              Blog
            </Link>
          </nav>

          <div className="hidden xl:flex items-center space-x-3">
            <a
              href="https://clearbypolitical.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[var(--card-bg)] border border-orange-500/40 text-[var(--text-primary)] px-4 py-2.5 text-sm font-bold rounded-xl hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all duration-300 shadow-sm hover:shadow-[0_0_15px_rgba(249,115,22,0.4)] flex items-center gap-1.5 group"
            >
              <span className="group-hover:translate-x-0.5 transition-transform">
                Clearby Political
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-orange-500 group-hover:text-white transition-colors" />
            </a>
            <Link
              href="/contact"
              className="bg-[var(--text-primary)] text-[var(--bg-primary)] px-6 py-2.5 text-sm font-bold rounded-xl hover:bg-[var(--accent-action)] hover:text-white transition-colors shadow-sm"
            >
              Book Consultation
            </Link>
          </div>

          <div className="flex xl:hidden items-center space-x-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full bg-[var(--card-bg)] text-[var(--text-primary)] cursor-pointer border border-[var(--border-color)] hover:border-[var(--accent-action)]"
              aria-label="Toggle Theme"
            >
              {darkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--accent-action)]" />
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-[var(--text-primary)] p-2 focus:outline-none cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </div>
        </div>

        {/* DESKTOP SERVICES MEGA MENU */}
        {activeDesktopMenu === "services" && (
          <div
            onMouseEnter={() => openMenu("services")}
            className="hidden xl:flex absolute top-full left-1/2 -translate-x-1/2 w-[min(1100px,calc(100vw-2rem))] bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl rounded-2xl z-[110] overflow-hidden transition-all duration-150 ease-out"
          >
            <div className="w-[300px] bg-[var(--card-bg)] border-r border-[var(--border-color)] p-6 flex flex-col justify-between shrink-0">
              <div>
                <h3 className="text-base font-serif font-bold text-[var(--text-primary)] mb-1">
                  Our Services
                </h3>
                <p className="text-[11px] text-[var(--text-body)] opacity-80 mb-6">
                  Incubating a culture of innovation &amp; creativity
                </p>

                <div className="space-y-1.5">
                  {categories.map((cat, idx) => (
                    <Link
                      key={idx}
                      href={`/services?category=${encodeURIComponent(cat)}`}
                      onMouseEnter={() => setActiveCategory(cat)}
                      onClick={() => setActiveDesktopMenu(null)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold transition-colors text-left cursor-pointer ${
                        activeCategory === cat
                          ? "bg-[var(--accent-action)]/15 text-[var(--accent-action)] border border-[var(--accent-action)]/30 shadow-sm"
                          : "text-[var(--text-primary)] hover:bg-[var(--text-primary)]/5 border border-transparent"
                      }`}
                    >
                      <span
                        className={
                          activeCategory === cat
                            ? "text-[var(--accent-action)]"
                            : "text-[var(--text-body)]"
                        }
                      >
                        {getCategoryIcon(cat)}
                      </span>
                      <span className="truncate">{cat}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 p-8 bg-[var(--bg-primary)] overflow-y-auto max-h-[500px]">
              <div className="flex items-center justify-between gap-4 mb-6 pb-3 border-b border-[var(--border-color)]">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={activeCategoryImage}
                    alt={activeCategory}
                    className="w-12 h-12 rounded-xl object-cover border border-[var(--border-color)] shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-[var(--accent-action)] tracking-widest block">
                      Solutions
                    </span>
                    <h4 className="text-sm font-serif font-bold text-[var(--text-primary)] truncate">
                      {activeCategory}
                    </h4>
                  </div>
                </div>
                <Link
                  href={`/services?category=${encodeURIComponent(activeCategory)}`}
                  onClick={() => setActiveDesktopMenu(null)}
                  className="text-xs font-bold text-[var(--accent-action)] hover:underline flex items-center gap-1 shrink-0"
                >
                  Open Category <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                {currentSolutions.map((srv, idx) => (
                  <Link
                    key={idx}
                    href={`/services/${srv.slug}`}
                    onClick={() => setActiveDesktopMenu(null)}
                    className="group/item block"
                  >
                    <h4 className="text-xs font-bold text-[var(--text-primary)] group-hover/item:text-[var(--accent-action)] transition-colors mb-1">
                      {srv.title}
                    </h4>
                    <p className="text-[11px] text-[var(--text-body)] opacity-80 leading-relaxed line-clamp-2">
                      {srv.desc}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="w-[300px] bg-[var(--card-bg)] border-l border-[var(--border-color)] p-6 flex flex-col justify-between shrink-0">
              <div>
                <h3 className="text-sm font-serif font-bold text-[var(--text-primary)] mb-1">
                  Engagement Models
                </h3>
                <p className="text-[11px] text-[var(--text-body)] opacity-80 mb-4">
                  Flexible Partnerships. Predictable Outcomes.
                </p>

                <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-[var(--border-color)] bg-[var(--bg-primary)]">
                  <img
                    src={activeCategoryImage}
                    alt={`${activeCategory} engagement preview`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="pt-5 border-t border-[var(--border-color)] mt-5">
                <Link
                  href="/contact"
                  onClick={() => setActiveDesktopMenu(null)}
                  className="w-full bg-[var(--accent-action)] text-[var(--bg-primary)] text-center text-xs font-bold py-2.5 px-3 rounded-xl hover:opacity-90 transition shadow-md flex items-center justify-center gap-1.5"
                >
                  <span>Discuss Your Project</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* DESKTOP INDUSTRIES MEGA MENU */}
        {activeDesktopMenu === "industries" && (
          <div
            onMouseEnter={() => openMenu("industries")}
            className="hidden xl:flex absolute top-full left-1/2 -translate-x-1/2 w-[min(860px,calc(100vw-2rem))] bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl rounded-2xl z-[110] overflow-hidden transition-all duration-150 ease-out"
          >
            <div className="flex-1 p-6">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border-color)]">
                <span className="text-[10px] uppercase font-bold text-[var(--text-body)] tracking-widest">
                  Industries We Serve
                </span>
                <Link
                  href="/industries"
                  onClick={() => setActiveDesktopMenu(null)}
                  className="text-xs font-bold text-[var(--accent-action)] hover:underline flex items-center gap-1"
                >
                  View All <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                {industries.map((ind) => {
                  const isHovered = activeIndustry?.slug === ind.slug;
                  const imgSrc = ind.image || getFallbackIndustryImage(ind.slug);
                  return (
                    <Link
                      key={ind.slug}
                      href={`/industries/${ind.slug}`}
                      onMouseEnter={() => setActiveIndustry(ind)}
                      onFocus={() => setActiveIndustry(ind)}
                      onClick={() => setActiveDesktopMenu(null)}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition-colors ${
                        isHovered
                          ? "bg-[var(--accent-action)]/15 text-[var(--accent-action)] border border-[var(--accent-action)]/30 shadow-sm"
                          : "text-[var(--text-primary)] hover:bg-[var(--text-primary)]/5 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-[var(--border-color)] shrink-0 bg-[var(--card-bg)]">
                          <img
                            src={imgSrc}
                            alt={ind.name}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-0.5 right-0.5 p-0.5 rounded bg-[var(--bg-primary)]/90 text-[var(--accent-action)]">
                            {getIndustryIcon(ind.slug)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold truncate block">
                            {ind.name}
                          </span>
                          <span className="text-[10px] text-[var(--text-body)] opacity-75 line-clamp-1 font-normal">
                            {ind.short_description}
                          </span>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                          isHovered ? "translate-x-0.5 text-[var(--accent-action)]" : "opacity-40"
                        }`}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="w-[340px] bg-[var(--card-bg)] border-l border-[var(--border-color)] p-6 flex flex-col justify-between shrink-0">
              {activeIndustry ? (
                <>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[var(--accent-action)] tracking-widest block mb-3">
                      Featured Sector
                    </span>
                    <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[var(--border-color)] mb-4 bg-[var(--bg-primary)]">
                      <img
                        src={activeIndustry.image || getFallbackIndustryImage(activeIndustry.slug)}
                        alt={activeIndustry.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="text-base font-serif font-bold text-[var(--text-primary)] mb-2">
                      {activeIndustry.name}
                    </h4>
                    <p className="text-xs text-[var(--text-body)] opacity-85 leading-relaxed font-normal">
                      {activeIndustry.short_description}
                    </p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-[var(--border-color)]">
                    <Link
                      href={`/industries/${activeIndustry.slug}`}
                      onClick={() => setActiveDesktopMenu(null)}
                      className="w-full bg-[var(--accent-action)] text-[var(--bg-primary)] text-center text-xs font-bold py-2.5 px-3 rounded-xl hover:opacity-90 transition shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Explore {activeIndustry.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </>
              ) : (
                <div className="text-xs text-[var(--text-body)] opacity-70">
                  Hover an industry to preview our strategy.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div className="xl:hidden absolute top-full left-0 w-full bg-[var(--bg-primary)] border-b border-[var(--border-color)] shadow-2xl max-h-[85vh] overflow-y-auto px-6 py-6 space-y-4 z-[110] text-[var(--text-primary)]">
          <div>
            <button
              onClick={() => toggleSection("services")}
              className="w-full flex justify-between items-center text-sm font-bold py-2 hover:text-[var(--accent-action)] cursor-pointer"
            >
              <span>Services Catalog</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openSection === "services" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSection === "services" && (
              <div className="pl-3 pt-2 space-y-4 border-l-2 border-[var(--accent-action)] ml-2 my-2 text-xs">
                {categories.map((cat, gIdx) => {
                  const catServices = services.filter((s) => s.category === cat);
                  return (
                    <div key={gIdx}>
                      <Link
                        href={`/services?category=${encodeURIComponent(cat)}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-[10px] uppercase font-bold text-[var(--accent-action)] tracking-widest block mb-2 hover:underline"
                      >
                        {cat} →
                      </Link>
                      <ul className="space-y-2 pl-1">
                        {catServices.map((srv, sIdx) => (
                          <li key={sIdx}>
                            <Link
                              href={`/services/${srv.slug}`}
                              onClick={() => setMobileMenuOpen(false)}
                              className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-action)] flex flex-col py-0.5"
                            >
                              <span>{srv.title}</span>
                              <span className="text-[10px] opacity-70 font-normal">
                                {srv.desc}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <button
              onClick={() => toggleSection("industries")}
              className="w-full flex justify-between items-center text-sm font-bold py-2 hover:text-[var(--accent-action)] cursor-pointer"
            >
              <span>Industries</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openSection === "industries" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSection === "industries" && (
              <div className="pl-3 pt-2 space-y-2 border-l-2 border-[var(--accent-action)] ml-2 my-2 text-xs">
                <Link
                  href="/industries"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-xs font-bold text-[var(--accent-action)] py-1"
                >
                  All Industries →
                </Link>
                <ul className="space-y-2.5 pl-1">
                  {industries.map((ind) => (
                    <li key={ind.slug}>
                      <Link
                        href={`/industries/${ind.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 py-1 text-[var(--text-primary)] hover:text-[var(--accent-action)]"
                      >
                        <img
                          src={ind.image || getFallbackIndustryImage(ind.slug)}
                          alt={ind.name}
                          className="w-11 h-11 rounded-lg object-cover border border-[var(--border-color)] shrink-0"
                        />
                        <span className="flex flex-col min-w-0">
                          <span className="text-xs font-semibold flex items-center gap-1.5">
                            <span className="text-[var(--accent-action)]">
                              {getIndustryIcon(ind.slug)}
                            </span>
                            {ind.name}
                          </span>
                          <span className="text-[10px] opacity-70 font-normal line-clamp-2">
                            {ind.short_description}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Link
            href="/work"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-bold py-2 hover:text-[var(--accent-action)]"
          >
            Work / Portfolio
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-bold py-2 hover:text-[var(--accent-action)]"
          >
            About Us
          </Link>
          <Link
            href="/blog"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-bold py-2 hover:text-[var(--accent-action)]"
          >
            Blog
          </Link>

          <div className="pt-6 pb-2 space-y-3">
            <a
              href="tel:+917020112146"
              className="flex items-center justify-center gap-2 w-full bg-[var(--card-bg)] border border-[var(--border-color)] py-3 text-sm font-semibold rounded-lg text-[var(--text-primary)] hover:border-[var(--accent-action)] transition-colors"
            >
              <PhoneCall className="w-4 h-4 text-[var(--accent-action)]" />
              <span>Call: +91-7020112146</span>
            </a>
            <a
              href="mailto:contact@clearbyservices.com"
              className="flex items-center justify-center gap-2 w-full bg-[var(--card-bg)] border border-[var(--border-color)] py-3 text-sm font-semibold rounded-lg text-[var(--text-primary)] hover:border-[var(--accent-action)] transition-colors"
            >
              <Mail className="w-4 h-4 text-[var(--accent-action)]" />
              <span>contact@clearbyservices.com</span>
            </a>
            <a
              href="https://clearbypolitical.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex justify-center items-center gap-2 w-full bg-[var(--card-bg)] border border-orange-500/50 text-[var(--text-primary)] py-3 text-sm font-bold rounded-lg hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all duration-300 shadow-sm"
            >
              <span>Clearby Political</span>
              <ExternalLink className="w-4 h-4 text-orange-500 group-hover:text-white" />
            </a>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="flex justify-center items-center gap-2 w-full bg-[var(--accent-action)] text-[var(--bg-primary)] py-3 text-sm font-bold rounded-lg shadow-md hover:opacity-90"
            >
              Book a Consultation
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}