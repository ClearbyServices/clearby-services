import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LINK_HEADER =
  '<https://clearbyservices.com/llms.txt>; rel="alternate"; type="text/markdown"; title="LLM Summary"';

const MARKDOWN_CONTENT = `# Clearby Services

AI-powered digital marketing, software engineering, and business growth agency in Pune, India.

- **Phone:** +91-7020112146 / +91-9503184448
- **Email:** contact@clearbyservices.com
- **Address:** VJ Indilife, Sus-Pashan Road, Vardayani Society, Sutarwadi, Pashan, Pune, Maharashtra 411021, India
- **Website:** https://clearbyservices.com
- **Political Division:** https://clearbypolitical.com/

## Core Services
- **Digital Marketing:** SEO, AEO & GEO, Social Media Marketing, Influencer Marketing, Content Marketing, Local SEO (GMB)
- **Performance Marketing:** Google & Meta Ads, LinkedIn & YouTube Ads, Lead Generation, Email/SMS/WhatsApp & Voice Marketing
- **AI Solutions:** Multilingual AI Calling (English, Hindi, Marathi), AI Video, AI Voice Over, AI Graphics & Content
- **Business Consulting:** Business Setup, Business Growth, Marketing & Brand Strategy
- **Branding & Design:** Logo & Brand Identity, Brochures, Visiting Cards, Company Profiles, Banners & Hoardings
- **Web & Software:** Website Design, React.js / Next.js, WordPress, E-commerce, Mobile Apps, Custom Software, UI/UX Design
- **Photography & Video Production:** Corporate Films, Event Coverage & Live Streaming, Portrait Photography

## Key Links
- [All Services](https://clearbyservices.com/services)
- [Our Work](https://clearbyservices.com/work)
- [About Us](https://clearbyservices.com/about)
- [Blog](https://clearbyservices.com/blog)
- [Book a Free Consultation](https://clearbyservices.com/contact)
`;

export function middleware(request: NextRequest) {
  const acceptHeader = request.headers.get("accept") || "";

  // Serve clean Markdown when requested by AI agents
  if (
    acceptHeader.includes("text/markdown") &&
    request.nextUrl.pathname === "/"
  ) {
    return new NextResponse(MARKDOWN_CONTENT, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        Link: LINK_HEADER,
        Vary: "Accept",
      },
    });
  }

  // Advertise llms.txt via Link headers on standard responses
  const response = NextResponse.next();
  response.headers.set("Link", LINK_HEADER);
  response.headers.set("Vary", "Accept");
  return response;
}

export const config = {
  matcher: "/",
};