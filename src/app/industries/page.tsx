import type { Metadata } from "next";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Industries We Serve | Digital Marketing Agency in Pune | Clearby Services",
  description:
    "Industry-specific digital marketing, SEO, Google Ads, Meta Ads, and AI calling solutions in Pune for Real Estate, Healthcare, Hotels, Education, Jewellery, Salons, and Manufacturing.",
  alternates: {
    canonical: "https://clearbyservices.com/industries",
  },
};

interface IndustryListItem {
  slug: string;
  name: string;
  image: string | null;
  image_alt: string | null;
  short_description: string | null;
}

export default async function IndustriesPage() {
  const { data: industries } = await supabase
    .from("industries")
    .select("slug, name, image, image_alt, short_description")
    .order("menu_order", { ascending: true });

  const list: IndustryListItem[] = industries || [];

  return (
    <main className="w-full bg-[var(--bg-primary)] text-[var(--text-body)] py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-[var(--accent-action)] tracking-widest uppercase mb-3 block">
            Industries We Serve
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[var(--text-primary)] mb-6">
            Digital Marketing Built for Your Industry
          </h1>
          <p className="text-base md:text-lg leading-relaxed">
            Every sector has different buyers, compliance rules, and conversion paths. Explore our
            Pune-focused marketing plans tailored to your business.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {list.map((industry) => (
            <Link
              key={industry.slug}
              href={`/industries/${industry.slug}`}
              className="bg-[var(--text-primary)]/5 border border-[var(--border-color)] rounded-3xl overflow-hidden hover:border-[var(--accent-action)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {industry.image && (
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-color)] bg-[var(--card-bg)]">
                    <img
                      src={industry.image}
                      alt={industry.image_alt || industry.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-8 pb-4">
                  <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-3 group-hover:text-[var(--accent-action)] transition-colors">
                    {industry.name}
                  </h2>
                  <p className="text-sm leading-relaxed opacity-90">
                    {industry.short_description}
                  </p>
                </div>
              </div>
              <div className="px-8 pb-8 pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-action)]">
                  Explore Strategy →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}