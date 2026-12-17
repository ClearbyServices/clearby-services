import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface IndustryFAQ {
  question: string;
  answer: string;
}

interface IndustryRecord {
  slug: string;
  name: string;
  image: string | null;
  image_alt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  hero_title: string;
  hero_question: string | null;
  hero_intro: string | null;
  blog_content: string;
  faqs: IndustryFAQ[];
  cta_heading: string | null;
  cta_description: string | null;
}

async function getIndustry(slug: string): Promise<IndustryRecord | null> {
  const { data, error } = await supabase
    .from("industries")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !data) return null;
  return data as IndustryRecord;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) return {};

  const url = `https://clearbyservices.com/industries/${industry.slug}`;
  const title = industry.meta_title || `${industry.hero_title} | Clearby Services`;
  const description = industry.meta_description || industry.hero_intro || "";

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      images: industry.image
        ? [
            {
              url: `https://clearbyservices.com${industry.image}`,
              alt: industry.image_alt || industry.name,
            },
          ]
        : undefined,
    },
  };
}

export default async function IndustryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) notFound();

  const faqs = Array.isArray(industry.faqs) ? industry.faqs : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: industry.hero_title,
        description: industry.meta_description || industry.hero_intro,
        provider: { "@id": "https://clearbyservices.com/#business" },
        areaServed: { "@type": "City", name: "Pune" },
        url: `https://clearbyservices.com/industries/${industry.slug}`,
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <main className="w-full bg-[var(--bg-primary)] text-[var(--text-body)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. HERO SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-color)]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <Link
              href="/industries"
              className="text-xs font-bold uppercase tracking-widest text-[var(--accent-action)] mb-4 inline-block"
            >
              ← All Industries
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-6 leading-tight">
              {industry.hero_title}
            </h1>
            {industry.hero_question && (
              <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
                {industry.hero_question}
              </h2>
            )}
            {industry.hero_intro && (
              <p className="text-base md:text-lg leading-relaxed mb-8">
                {industry.hero_intro}
              </p>
            )}
            <div className="flex flex-wrap gap-4">
              <Link
                href="/contact"
                className="bg-[var(--accent-action)] text-[var(--bg-primary)] font-bold py-3.5 px-7 rounded-2xl text-sm hover:opacity-90 transition"
              >
                Book a Free Consultation
              </Link>
              <a
                href="https://wa.me/919503184448"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[var(--border-color)] text-[var(--text-primary)] font-bold py-3.5 px-7 rounded-2xl text-sm hover:border-[var(--accent-action)] transition"
              >
                Message on WhatsApp
              </a>
            </div>
          </div>

          {industry.image && (
            <div className="lg:col-span-5">
              <div className="p-3 rounded-3xl bg-[var(--text-primary)]/5 border border-[var(--border-color)] shadow-xl overflow-hidden">
                <img
                  src={industry.image}
                  alt={industry.image_alt || industry.name}
                  className="w-full h-auto aspect-square object-cover rounded-2xl"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. MIDDLE SECTION (BLOG-STYLE ARTICLE) */}
      <article className="py-16 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-color)]">
        <div
          className="max-w-4xl mx-auto space-y-6 text-base leading-relaxed
            [&_h2]:text-3xl [&_h2]:font-serif [&_h2]:font-bold [&_h2]:text-[var(--text-primary)] [&_h2]:pt-8 [&_h2]:mb-3
            [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[var(--text-primary)] [&_h3]:pt-4 [&_h3]:mb-2
            [&_p]:leading-relaxed [&_p]:opacity-90
            [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2
            [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2
            [&_strong]:text-[var(--text-primary)]
            [&_a]:text-[var(--accent-action)] [&_a]:underline
            [&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_table]:my-6 [&_table]:border [&_table]:border-[var(--border-color)] [&_table]:rounded-xl [&_table]:overflow-hidden
            [&_thead]:bg-[var(--text-primary)]/10 [&_thead]:text-[var(--text-primary)]
            [&_th]:p-4 [&_th]:font-bold [&_td]:p-4 [&_td]:border-t [&_td]:border-[var(--border-color)] [&_td]:align-top"
          dangerouslySetInnerHTML={{ __html: industry.blog_content }}
        />
      </article>

      {/* 3. FAQS */}
      {faqs.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-color)]">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-8">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <details
                  key={i}
                  className="p-6 rounded-2xl bg-[var(--text-primary)]/5 border border-[var(--border-color)]"
                >
                  <summary className="font-bold text-[var(--text-primary)] cursor-pointer">
                    {faq.question}
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--text-primary)] mb-4">
            {industry.cta_heading || "Start With a Free Consultation"}
          </h2>
          <p className="mb-8">
            {industry.cta_description ||
              "Tell us about your business and goals. We will suggest a customised plan and a realistic first step."}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="bg-[var(--accent-action)] text-[var(--bg-primary)] font-bold py-4 px-8 rounded-full text-sm hover:opacity-90 transition"
            >
              Book a Free Consultation
            </Link>
            <a
              href="https://wa.me/919503184448"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[var(--border-color)] text-[var(--text-primary)] font-bold py-4 px-8 rounded-full text-sm hover:border-[var(--accent-action)] transition"
            >
              Message on WhatsApp
            </a>
          </div>
          <p className="text-xs opacity-75 mt-4">
            Call +91 9503184448 or +91 7020112146
          </p>
        </div>
      </section>
    </main>
  );
}