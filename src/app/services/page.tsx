import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ServicesFilters from "@/components/ServicesFilters";
import { supabase } from "@/lib/supabaseClient";

export const dynamic = "force-dynamic";

interface SupabaseServiceRow {
  slug: string;
  title: string;
  sub_menu?: string | null;
  category?: string | null;
  h1?: string | null;
  intro_paragraphs?: string[] | null;
  menu_order?: number | null;
  image_url?: string | null;
}

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  "digital marketing": "/all-services/Digital%20Marketing/Digital%20Marketing.png",
  "performance marketing":
    "/all-services/Performance%20Marketing%20%26%20Lead%20Generation/Performance%20Marketing%20%26%20Lead%20Generation.png",
  "performance marketing & lead generation":
    "/all-services/Performance%20Marketing%20%26%20Lead%20Generation/Performance%20Marketing%20%26%20Lead%20Generation.png",
  "business consulting": "/all-services/Business%20Consulting/Business%20Consulting.png",
  "branding & design": "/all-services/Branding%20%26%20Design/Branding%20%26%20Design.png",
  "technology & development":
    "/all-services/Technology%20%26%20Development/Technology%20%26%20Development.png",
  "video & media": "/all-services/Video%20%26%20Media/Video%20%26%20Media.png",
};

function normalizeAssetUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  // Prevent double-encoding if DB already stores %20 / %26
  if (trimmed.includes("%20") || trimmed.includes("%26")) {
    return trimmed;
  }
  return encodeURI(trimmed);
}

function getServiceImage(category?: string | null, imageUrl?: string | null): string {
  const normalizedUrl = imageUrl ? normalizeAssetUrl(imageUrl) : "";
  if (normalizedUrl) {
    return normalizedUrl;
  }

  const normalized = (category || "").trim().toLowerCase();
  if (CATEGORY_IMAGE_MAP[normalized]) {
    return CATEGORY_IMAGE_MAP[normalized];
  }

  if (normalized.includes("market") && !normalized.includes("performance")) {
    return CATEGORY_IMAGE_MAP["digital marketing"];
  }
  if (normalized.includes("performance") || normalized.includes("lead")) {
    return CATEGORY_IMAGE_MAP["performance marketing"];
  }
  if (normalized.includes("consult")) {
    return CATEGORY_IMAGE_MAP["business consulting"];
  }
  if (normalized.includes("brand") || normalized.includes("design")) {
    return CATEGORY_IMAGE_MAP["branding & design"];
  }
  if (
    normalized.includes("tech") ||
    normalized.includes("dev") ||
    normalized.includes("web") ||
    normalized.includes("software")
  ) {
    return CATEGORY_IMAGE_MAP["technology & development"];
  }
  if (normalized.includes("video") || normalized.includes("media")) {
    return CATEGORY_IMAGE_MAP["video & media"];
  }

  return CATEGORY_IMAGE_MAP["digital marketing"];
}

async function getServices(categoryFilter?: string) {
  let query = supabase
    .from("services")
    .select("slug, title, sub_menu, category, h1, intro_paragraphs, menu_order, image_url")
    .order("menu_order", { ascending: true });

  const trimmedCategory = categoryFilter?.trim();
  if (trimmedCategory && trimmedCategory.toLowerCase() !== "all") {
    query = query.ilike("category", trimmedCategory);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching services Details:", JSON.stringify(error, null, 2));
    return [];
  }

  if (!data) return [];

  return data.map((item: SupabaseServiceRow) => ({
    slug: item.slug,
    title: item.sub_menu || item.title,
    sub_menu: item.sub_menu ?? undefined,
    category: item.category || "General",
    h1: item.h1 ?? undefined,
    desc:
      item.intro_paragraphs?.[0] ||
      "Professional technology and digital marketing services tailored to your business goals.",
    imageUrl: getServiceImage(item.category, item.image_url),
  }));
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const selectedCategory = resolvedSearchParams?.category?.trim() || "";

  const [allServices, filteredServices] = await Promise.all([
    getServices(),
    selectedCategory ? getServices(selectedCategory) : Promise.resolve(null),
  ]);

  const services = filteredServices ?? allServices;
  const availableCategories = Array.from(
    new Set(allServices.map((s) => s.category?.trim()).filter(Boolean))
  );

  return (
    <div className="w-full flex flex-col bg-[var(--bg-primary)] transition-colors duration-300">
      {/* 1. HEADER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 text-center relative">
        <div
          aria-hidden="true"
          className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-[var(--accent-action)]/10 rounded-full blur-[120px] pointer-events-none"
        />

        <span className="text-xs font-bold text-[var(--accent-action)] tracking-widest uppercase mb-4 block relative z-10">
          Our Capabilities
        </span>
        <h1 className="text-4xl md:text-6xl font-serif font-bold text-[var(--text-primary)] mb-6 relative z-10 tracking-tight">
          {selectedCategory ? selectedCategory : "Services & Solutions"}
        </h1>
        <p className="text-[var(--text-body)] max-w-3xl mx-auto leading-relaxed text-base md:text-lg opacity-90 relative z-10">
          Comprehensive technology and digital marketing solutions, tailored to scale your business.
          From custom software engineering and AI automation to data-driven performance marketing,
          our specialists ensure technical precision and high-impact growth.
        </p>
      </section>

      {/* 2 & 3. DYNAMIC CATEGORY H1/IMAGE, FILTERS & SERVICES GRID */}
      <ServicesFilters
        services={services}
        availableCategories={availableCategories}
        initialCategory={selectedCategory || "All"}
      />

      {/* 4. BOTTOM CTA */}
      <section className="w-full py-24 bg-[var(--card-bg)] border-t border-[var(--border-color)] px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[var(--accent-action)]/5 to-transparent pointer-events-none"
        />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-[var(--text-primary)] mb-4">
              Not sure which service you need?
            </h2>
            <p className="text-[var(--text-body)] text-sm opacity-90 max-w-xl">
              Talk to our digital experts today. We will audit your current setup and provide a custom
              roadmap for growth.
            </p>
          </div>
          <Link
            href="/contact"
            className="bg-[var(--accent-action)] text-[var(--bg-primary)] font-bold py-4 px-8 rounded-xl hover:opacity-90 transition shadow-lg whitespace-nowrap text-sm flex items-center gap-2"
          >
            Schedule a Free Consultation <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}