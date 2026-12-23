"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Code,
  Megaphone,
  Palette,
  Cpu,
  Rocket,
  Camera,
  Briefcase,
  Layout,
  Layers,
  ArrowRight,
} from "lucide-react";

interface ServiceItem {
  slug: string;
  title: string;
  sub_menu?: string;
  category: string;
  h1?: string;
  intro_paragraphs?: string[];
  desc?: string;
  imageUrl?: string;
}

interface ServicesFiltersProps {
  services?: ServiceItem[];
  availableCategories?: string[];
  initialCategory?: string;
}

const CATEGORY_META: Record<string, { h1: string; image: string; subtitle: string }> = {
  "digital marketing": {
    h1: "Digital Marketing Services",
    image: "/all-services/Digital%20Marketing/Digital%20Marketing.png",
    subtitle:
      "Search visibility (SEO, AEO & GEO), social media, content, and local discovery built for enquiries.",
  },
  "performance marketing & lead generation": {
    h1: "Performance Marketing & Lead Generation",
    image:
      "/all-services/Performance%20Marketing%20%26%20Lead%20Generation/Performance%20Marketing%20%26%20Lead%20Generation.png",
    subtitle:
      "Paid acquisition across Google, Meta, and direct channels focused on calls, bookings, and pipeline.",
  },
  "business consulting": {
    h1: "Business Consulting & Advisory",
    image: "/all-services/Business%20Consulting/Business%20Consulting.png",
    subtitle:
      "Practical growth roadmaps, startup setup guidance, and go-to-market planning.",
  },
  "branding & design": {
    h1: "Branding & Design",
    image: "/all-services/Branding%20%26%20Design/Branding%20%26%20Design.png",
    subtitle:
      "Cohesive identities, UI/UX systems, collateral, and print-ready brand assets.",
  },
  "technology & development": {
    h1: "Technology & Development",
    image:
      "/all-services/Technology%20%26%20Development/Technology%20%26%20Development.png",
    subtitle:
      "Web platforms, full-stack engineering, e-commerce, mobile apps, and automation.",
  },
  "video & media": {
    h1: "Video & Media Production",
    image: "/all-services/Video%20%26%20Media/Video%20%26%20Media.png",
    subtitle:
      "Commercial shoots, corporate films, event coverage, and visual storytelling.",
  },
};

function normalizeAssetUrl(raw?: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.includes("%20") || trimmed.includes("%26")) {
    return trimmed;
  }
  return encodeURI(trimmed);
}

function resolveServiceImage(category: string, serviceImageUrl?: string): string {
  const normalizedServiceUrl = normalizeAssetUrl(serviceImageUrl);
  if (normalizedServiceUrl) return normalizedServiceUrl;

  const normalizedCategory = (category || "").trim().toLowerCase();
  if (CATEGORY_META[normalizedCategory]?.image) {
    return CATEGORY_META[normalizedCategory].image;
  }

  return "/all-services/Digital%20Marketing/Digital%20Marketing.png";
}

export default function ServicesFilters({
  services = [],
  availableCategories,
  initialCategory = "All",
}: ServicesFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const gridRef = useRef<HTMLElement | null>(null);

  const safeServices = Array.isArray(services) ? services : [];

  const uniqueCategories = Array.from(
    new Set(
      (availableCategories && availableCategories.length > 0
        ? availableCategories
        : safeServices.map((s) => s.category)
      )
        .map((c) => c?.trim())
        .filter(Boolean)
    )
  ) as string[];

  const filters = ["All", ...uniqueCategories];

  const paramCategory = searchParams.get("category")?.trim() || initialCategory?.trim();
  const matchedParam =
    paramCategory &&
    filters.find((f) => f.toLowerCase() === paramCategory.toLowerCase());

  const [activeFilter, setActiveFilter] = useState<string>(matchedParam || "All");

  useEffect(() => {
    const nextFilter = matchedParam || "All";
    setActiveFilter((prev) => (prev === nextFilter ? prev : nextFilter));
  }, [matchedParam]);

  const handleSelectCategory = (filter: string) => {
    setActiveFilter(filter);

    const params = new URLSearchParams(searchParams.toString());
    if (filter === "All") {
      params.delete("category");
    } else {
      params.set("category", filter);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });

    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const filteredServices =
    activeFilter === "All"
      ? safeServices
      : safeServices.filter(
          (service) =>
            service.category?.trim().toLowerCase() === activeFilter.trim().toLowerCase()
        );

  const normalizedFilter = activeFilter.trim().toLowerCase();
  const activeMeta = CATEGORY_META[normalizedFilter];
  const heroHeading =
    activeFilter === "All"
      ? "Services & Solutions"
      : activeMeta?.h1 || filteredServices[0]?.h1 || activeFilter;
  const heroImage =
    activeFilter === "All"
      ? null
      : resolveServiceImage(activeFilter, filteredServices[0]?.imageUrl);
  const heroSubtitle =
    activeFilter === "All"
      ? null
      : activeMeta?.subtitle || filteredServices[0]?.desc || null;

  const getCategoryIcon = (category: string = "") => {
    const cat = category.toLowerCase();
    if (cat.includes("tech") || cat.includes("dev") || cat.includes("web") || cat.includes("app"))
      return <Code className="w-5 h-5" aria-hidden="true" />;
    if (cat.includes("market") || cat.includes("seo") || cat.includes("lead"))
      return <Megaphone className="w-5 h-5" aria-hidden="true" />;
    if (cat.includes("ai") || cat.includes("automation") || cat.includes("data"))
      return <Cpu className="w-5 h-5" aria-hidden="true" />;
    if (cat.includes("startup") || cat.includes("setup"))
      return <Rocket className="w-5 h-5" aria-hidden="true" />;
    if (cat.includes("graphic") || cat.includes("print") || cat.includes("brand"))
      return <Palette className="w-5 h-5" aria-hidden="true" />;
    if (cat.includes("ui") || cat.includes("ux") || cat.includes("design"))
      return <Layout className="w-5 h-5" aria-hidden="true" />;
    if (cat.includes("photo") || cat.includes("video") || cat.includes("media"))
      return <Camera className="w-5 h-5" aria-hidden="true" />;
    if (cat.includes("consult")) return <Briefcase className="w-5 h-5" aria-hidden="true" />;
    return <Layers className="w-5 h-5" aria-hidden="true" />;
  };

  return (
    <>
      {/* ACTIVE CATEGORY H1 + IMAGE */}
      <section ref={gridRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 scroll-mt-28">
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--card-bg)] p-6 md:p-10 shadow-lg flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="text-center lg:text-left max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--accent-action)] block mb-2">
              {activeFilter === "All" ? "All Categories" : activeFilter}
            </span>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[var(--text-primary)] tracking-tight mb-3">
              {heroHeading}
            </h2>
            {heroSubtitle && (
              <p className="text-sm md:text-base text-[var(--text-body)] opacity-90 leading-relaxed">
                {heroSubtitle}
              </p>
            )}
          </div>

          {heroImage && (
            <div className="w-full max-w-sm lg:w-80 shrink-0 rounded-2xl overflow-hidden border border-[var(--border-color)] bg-[var(--bg-primary)] shadow-md">
              <img
                src={heroImage}
                alt={heroHeading}
                className="w-full h-48 object-cover"
              />
            </div>
          )}
        </div>
      </section>

      {/* 2. CATEGORY FILTERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="flex flex-wrap justify-center gap-3">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() => handleSelectCategory(filter)}
              className={`px-5 py-2.5 text-xs font-semibold border rounded-full transition-all duration-300 shadow-sm cursor-pointer ${
                activeFilter === filter
                  ? "bg-[var(--accent-action)] text-[var(--bg-primary)] border-[var(--accent-action)] shadow-md scale-105"
                  : "bg-[var(--card-bg)] text-[var(--text-primary)] border-[var(--border-color)] hover:border-[var(--accent-action)] hover:text-[var(--accent-action)]"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      {/* 3. SERVICES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.length > 0 ? (
            filteredServices.map((service, idx) => {
              const serviceDescription =
                service.intro_paragraphs?.[0] ||
                service.desc ||
                "Professional solution tailored to scale your business operations.";

              const displayTitle = service.sub_menu || service.title;
              const cardImage = resolveServiceImage(service.category, service.imageUrl);

              return (
                <Link
                  key={`${service.slug}-${idx}`}
                  href={`/services/${service.slug}`}
                  className="bg-[var(--card-bg)] p-8 border border-[var(--border-color)] shadow-xl rounded-2xl flex flex-col justify-between transition-all duration-300 hover:border-[var(--accent-action)] hover:shadow-2xl hover:-translate-y-1.5 group relative overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-action)]"
                >
                  <div
                    aria-hidden="true"
                    className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-action)]/5 rounded-full blur-3xl group-hover:bg-[var(--accent-action)]/10 transition-colors pointer-events-none"
                  />

                  <div className="relative z-10">
                    {cardImage ? (
                      <div className="w-full h-40 rounded-xl overflow-hidden border border-[var(--border-color)] mb-5 bg-[var(--bg-primary)]">
                        <img
                          src={cardImage}
                          alt={displayTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--accent-action)] flex items-center justify-center rounded-xl mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300">
                        {getCategoryIcon(service.category)}
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-[var(--accent-action)] tracking-widest mb-3 uppercase block">
                      {service.category || "General"}
                    </span>
                    <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3 group-hover:text-[var(--accent-action)] transition-colors">
                      {displayTitle}
                    </h3>
                    <p className="text-sm text-[var(--text-body)] mb-8 leading-relaxed opacity-90 line-clamp-3">
                      {serviceDescription}
                    </p>
                  </div>

                  <div className="relative z-10 inline-flex items-center gap-2 text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-action)] transition-colors mt-auto pt-5 border-t border-[var(--border-color)] w-full">
                    <span>Explore Service</span>
                    <ArrowRight
                      className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="col-span-full py-20 text-center text-[var(--text-body)] text-sm bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl">
              No services found for this category. Check back soon.
            </div>
          )}
        </div>
      </section>
    </>
  );
}