'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { industries } from './industryData';
import styles from './campaign.module.css';

const CONTACT_INFO = {
  phoneDisplay: '+91-7020112146',
  phoneHref: 'tel:+917020112146',
  whatsappHref: 'https://wa.me/917020112146',
  email: 'contact@clearbyservices.com',
  address: 'VJ Indilife Sus-Pashan Road, Vardayani Society, Sutarwadi, Pashan Pune, Maharashtra 411021',
  jurisdictionCity: 'Pune',
};

const iconPaths: Record<string, string> = {
  arrow: 'M5 12h14m-7-7 7 7-7 7',
  building: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4',
  calendar: 'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z',
  check: 'm5 12 4 4L19 6',
  chevron: 'm6 9 6 6 6-6',
  clock: 'M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  education: 'M2 10 12 5l10 5-10 5-10-5Zm4 2.5v5c3.5 2.5 8.5 2.5 12 0v-5M22 10v6',
  gem: 'm6 3-4 6 10 13L22 9l-4-6H6Zm-4 6h20M6 3l6 19 6-19M2 9l10-6 10 6',
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1V10Z',
  mail: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2Zm18 2-10 7L2 6',
  medical: 'M12 8v8m-4-4h8M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Z',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  scissors: 'm6 7 12 12M6 17 18 5m-12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-3-11 2 2 4-4',
  sparkles: 'm12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z',
  trees: 'M12 22v-7m0 0 5-5h-3l4-5 4 5h-3l4 5h-4m-7 0-5-5h3L6 5l-4 5h3l-4 5h4',
};

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name] ?? iconPaths.sparkles} />
    </svg>
  );
}

const cityOptions = ['Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Kolhapur', 'Satara'];
const painIconClasses = [styles.painIcon1, styles.painIcon2, styles.painIcon3, styles.painIcon4];

const faqs = [
  {
    question: 'Is it really only ₹1?',
    answer: 'Yes. ₹1 covers the strategy and 30-day content calendar described on this page.',
  },
  {
    question: 'Are design, posting and ads included?',
    answer: 'No. Graphic design, video production, page management and ad spend are not part of this offer.',
  },
  {
    question: 'Will I be charged after 30 days?',
    answer: 'Not automatically. Any paid service starts only after you agree to it.',
  },
  {
    question: 'Do you guarantee leads or followers?',
    answer: 'No. Results depend on your business, content, execution and market.',
  },
];

const terms = [
  ['Offer', 'A social media marketing strategy and a 30-day content calendar for ₹1.'],
  ['Eligibility', 'For business owners and authorised representatives of businesses in Maharashtra. One offer per business.'],
  ['Trial period', 'The trial lasts 30 days from the date the calendar is delivered.'],
  ['Payment', '₹1 is payable via the UPI link shared on WhatsApp after submitting your details. Work begins after payment and receipt of business details.'],
  ['Delivery', 'Within 5 working days of receiving complete details. Delays in sharing information may delay delivery.'],
  ['Scope', 'One round of minor revisions is included, if requested within 3 working days of delivery. Design, video, posting, page management and advertising are excluded.'],
  ['Refund', 'The ₹1 is non-refundable, except if Clearby Services cannot deliver the plan.'],
  ['Discontinuation', 'You may discontinue at any time by informing us by email or WhatsApp. We request you to share the reason so we can improve.'],
  ['After the trial', 'There is no automatic renewal or charge. Further services need a separate written agreement and quotation.'],
  ['Your responsibilities', 'You will provide accurate information and hold the rights to any logos, photos and other material you share.'],
  ['No guarantee', 'We do not guarantee any number of leads, followers, sales, bookings or admissions.'],
  ['Regulated sectors', 'Healthcare, real estate and education clients are responsible for verifying claims and meeting the rules for their sector, including MahaRERA requirements where applicable.'],
  ['Privacy', 'Your details are used to deliver this offer and contact you about our services, as described in our Privacy Policy. You may ask us to stop contacting you.'],
  ['Changes', 'Clearby Services may decline a request or change or withdraw the offer. Paid requests already accepted will be delivered or refunded.'],
  ['Jurisdiction', `These terms are governed by the laws of India, with courts in ${CONTACT_INFO.jurisdictionCity}, Maharashtra having jurisdiction.`],
];

type FieldErrors = Partial<Record<'fullName' | 'businessName' | 'mobile' | 'email' | 'city' | 'industry' | 'consent', string>>;

export default function CampaignLanding() {
  const [activeIndustryId, setActiveIndustryId] = useState(industries[0].id);
  const [city, setCity] = useState('');
  const [industry, setIndustry] = useState('');
  const [mainGoal, setMainGoal] = useState('More enquiries');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [termsOpen, setTermsOpen] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const termsRef = useRef<HTMLElement | null>(null);

  const activeIndustry = industries.find((item) => item.id === activeIndustryId) ?? industries[0];

  useEffect(() => {
    const updateStickyBar = () => {
      const heroCta = document.getElementById('hero-cta-anchor');
      const formSection = document.getElementById('lead-form');
      if (!heroCta || !formSection) return;

      const heroPassed = heroCta.getBoundingClientRect().bottom < 0;
      const formRect = formSection.getBoundingClientRect();
      const formVisible = formRect.top < window.innerHeight && formRect.bottom > 0;
      setShowStickyBar(heroPassed && !formVisible);
    };

    window.addEventListener('scroll', updateStickyBar, { passive: true });
    updateStickyBar();
    return () => window.removeEventListener('scroll', updateStickyBar);
  }, []);

  function chooseIndustryForForm(name: string) {
    setIndustry(name);
    setErrors((previous) => ({ ...previous, industry: undefined }));
  }

  function openTerms() {
    setTermsOpen(true);
    window.setTimeout(() => termsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  }

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isSubmitted) return;

    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get('fullName') ?? '').trim();
    const businessName = String(formData.get('businessName') ?? '').trim();
    const rawMobile = String(formData.get('mobile') ?? '');
    const rawDigits = rawMobile.replace(/\D/g, '');
    const cleanMobile =
      rawDigits.startsWith('91') && rawDigits.length === 12
        ? rawDigits.slice(2)
        : rawDigits;
    const email = String(formData.get('email') ?? '').trim();
    const socialLink = String(formData.get('socialLink') ?? '').trim();
    const consent = formData.get('consent') === 'on';
    const nextErrors: FieldErrors = {};

    if (!fullName) nextErrors.fullName = 'Please enter your full name.';
    if (!businessName) nextErrors.businessName = 'Please enter your business name.';
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Please enter a valid email address.';
    if (!city.trim()) nextErrors.city = 'Please enter your city in Maharashtra.';
    if (!industry) nextErrors.industry = 'Please select your industry.';
    if (!consent) nextErrors.consent = 'Please accept the Terms & Conditions to proceed.';

    setErrors(nextErrors);
    setStatus(null);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    const payload = {
      fullName,
      businessName,
      phone: cleanMobile,
      email,
      city: city.trim(),
      industry,
      socialLink,
      mainGoal,
    };

    try {
      const response = await fetch('/api/1-rupee-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      let result: { success?: boolean; error?: string };
      try {
        result = await response.json();
      } catch {
        throw new Error('The server returned an invalid response.');
      }

      if (!response.ok || result.success !== true) {
        throw new Error(result.error || 'The server could not accept your request.');
      }

      setStatus({ type: 'success', message: 'Thanks! Your request has been sent. Our team will message you on WhatsApp shortly.' });
      setIsSubmitted(true);
    } catch (error) {
      console.error('Lead form submission failed:', error);
      const message = error instanceof TypeError
        ? 'Could not connect to the email service. Check your internet, DNS, VPN, or firewall and try again.'
        : error instanceof Error
          ? error.message
          : 'An unexpected error occurred.';
      setStatus({ type: 'error', message: `We couldn’t send your request. ${message}` });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a className={styles.brand} href="#" aria-label="Clearby Services home">
            <Image className={styles.logo} src="/1-rupee-plan/logo.png" alt="" width={40} height={40} priority />
            <span className={styles.brandCopy}>
              <strong>Clearby Services</strong>
              <small>Maharashtra Business Growth</small>
            </span>
          </a>
          <a className={styles.headerButton} href="#lead-form">Claim ₹1 Plan <Icon name="arrow" size={16} /></a>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroDots} />
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <span className={styles.eyebrow}><Icon name="pin" size={16} /> Exclusively for Businesses in Maharashtra</span>
              <h1>Your next 30 days of social media, planned for <span>just ₹1.</span></h1>
              <p className={styles.heroLead}>Get a customised social media marketing strategy and 30-day content calendar for your business in Maharashtra.</p>
              <div id="hero-cta-anchor">
                <a className={styles.primaryButton} href="#lead-form">Get My ₹1 Plan <Icon name="arrow" /></a>
              </div>
              <div className={styles.trustLine}>
                <span><Icon name="check" size={16} /> 30-day trial</span><i>·</i>
                <span><Icon name="shield" size={16} /> No automatic charges</span><i>·</i>
                <span><Icon name="sparkles" size={16} /> No obligation to continue</span>
              </div>
            </div>

            <div className={styles.heroVisual}>
              <span className={styles.deliveryBadge}><Icon name="clock" size={15} /> Delivered in 5 Working Days</span>
              <div className={styles.calendarCard}>
                <div className={styles.calendarHeader}>
                  <div><span className={styles.kicker}>Sample Deliverable</span><h2>30-Day Maharashtra Content Plan</h2></div>
                  <span className={styles.calendarIcon}><Icon name="calendar" size={20} /></span>
                </div>
                {[
                  ['01', 'Local Trust & Story Intro', 'Reel', 'Hook: Why Maharashtra families choose us...'],
                  ['08', 'Festive & Occasion Special Offer', 'Carousel', 'CTA: WhatsApp keyword for priority booking'],
                  ['15', 'Customer Proof & FAQ Breakdown', 'Post + Story', 'Caption + 12 high-intent local hashtags'],
                ].map(([day, title, format, note]) => (
                  <article className={styles.calendarRow} key={day}>
                    <span className={styles.day}><small>Day</small><strong>{day}</strong></span>
                    <span className={styles.calendarDetails}><strong>{title}</strong><small>{note}</small></span>
                    <span className={styles.formatTag}>{format}</span>
                  </article>
                ))}
                <div className={styles.calendarFooter}><span>+ 1-on-1 Walkthrough Call Included</span><strong>All for ₹1</strong></div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.sectionMuted}>
          <div className={styles.container}>
            <div className={styles.sectionHeading}><span className={styles.kicker}>Sound Familiar?</span><h2>Is your social media running without a plan?</h2></div>
            <div className={styles.painGrid}>
              {[
                ['Inconsistent Posting', 'You post only when you find the time.'],
                ['Daily Content Guesswork', 'You are not sure what to post next.'],
                ['Missed Festive Moments', 'Festivals and offers arrive before your creatives are planned.'],
                ['Likes Without Leads', 'Your page gets views or likes, but few enquiries.'],
              ].map(([title, description], index) => (
                <article className={styles.painCard} key={title}>
                  <span className={`${styles.painIcon} ${painIconClasses[index]}`}><Icon name={index === 0 ? 'clock' : index === 1 ? 'sparkles' : index === 2 ? 'calendar' : 'arrow'} /></span>
                  <div><h3>{title}</h3><p>{description}</p></div>
                </article>
              ))}
            </div>
            <div className={styles.banner}>
              <p>You focus on your business. We will help you plan how it shows up online.</p>
              <a className={styles.primaryButton} href="#lead-form">Start My ₹1 Plan</a>
            </div>
          </div>
        </section>

        <section className={styles.sectionWhite}>
          <div className={styles.containerNarrow}>
            <div className={styles.packageCard}>
              <div className={styles.packageHeader}>
                <div><span className={styles.greenPill}>Complete 30-Day Strategy Package</span><h2>What you get for ₹1</h2></div>
                <div className={styles.priceAnchor}><small>Standard Audit: ₹4,999</small><strong>Today: ₹1</strong></div>
              </div>
              <ul className={styles.deliverables}>
                {[
                  ['Business and page review:', 'a look at your current social media presence.'],
                  ['Audience profile:', 'who to speak to and what they care about.'],
                  ['Platform strategy:', 'where to focus, such as Instagram, Facebook or LinkedIn.'],
                  ['30-day content calendar:', 'dates, topics, formats and caption ideas.'],
                  ['Festival and occasion planning:', 'relevant dates for your Maharashtra audience.'],
                  ['Hashtags and calls to action:', 'suggestions to encourage enquiries.'],
                  ['One consultation call:', 'we walk you through the plan.'],
                ].map(([label, text]) => <li key={label}><Icon name="check" size={17} /><p><strong>{label}</strong> {text}</p></li>)}
              </ul>
              <div className={styles.packageAction}><span>Includes 1 round of minor revisions within 3 working days of delivery.</span><a className={styles.primaryButton} href="#lead-form">Get My ₹1 Plan →</a></div>
            </div>
          </div>
        </section>

        <section className={styles.sectionMuted} id="industries">
          <div className={styles.containerNarrow}>
            <div className={styles.sectionHeading}>
              <span className={styles.kicker}>Tailored By Sector</span><h2>Who it is for</h2>
              <p>Select your business category below to see the exact content themes we plan for Maharashtra brands.</p>
            </div>
            <div className={styles.industryTabs} role="tablist" aria-label="Choose your business category">
              {industries.map((item) => (
                <button
                  type="button"
                  role="tab"
                  id={`industry-tab-${item.id}`}
                  aria-selected={item.id === activeIndustryId}
                  aria-controls="industry-spotlight"
                  className={`${styles.industryTab} ${item.id === activeIndustryId ? styles.industryTabActive : ''}`}
                  onClick={() => setActiveIndustryId(item.id)}
                  key={item.id}
                >
                  <Icon name={item.icon} size={16} /> {item.name}
                </button>
              ))}
            </div>
            <div className={styles.spotlight} id="industry-spotlight" role="tabpanel" aria-labelledby={`industry-tab-${activeIndustry.id}`} aria-live="polite">
              <div className={styles.spotlightHeader}>
                <span className={styles.kicker}><Icon name={activeIndustry.icon} size={16} /> For {activeIndustry.name}</span>
                <h3>{activeIndustry.summary}</h3>
                <p>{activeIndustry.audience}</p>
              </div>
              <div className={styles.spotlightGrid}>
                <div className={styles.industryImage}>
                  <Image src={activeIndustry.image} alt={activeIndustry.name} fill sizes="(max-width: 900px) 100vw, 50vw" />
                  <div className={styles.imageCaption}><small>Industry spotlight</small><strong>{activeIndustry.name}</strong></div>
                </div>
                <div className={styles.ideaColumn}>
                  <h4>Content ideas made for this industry</h4>
                  <div className={styles.ideaList}>
                    {activeIndustry.ideas.map((idea, index) => (
                      <article className={styles.ideaCard} key={idea.title}>
                        <span className={styles.ideaNumber}>{String(index + 1).padStart(2, '0')}</span>
                        <div><small>{idea.format}</small><h5>{idea.title}</h5><p>{idea.description}</p></div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
              <div className={styles.spotlightAction}>
                <a className={styles.primaryButton} href="#lead-form" onClick={() => chooseIndustryForForm(activeIndustry.name)}>
                  Plan for {activeIndustry.name} <Icon name="arrow" size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.sectionWhite}>
          <div className={styles.container}>
            <div className={styles.sectionHeading}><span className={styles.kicker}>Simple 5-Step Process</span><h2>How it works</h2></div>
            <div className={styles.stepsGrid}>
              {[
                ['01', 'Fill in the form', 'Share your basic business info, city, and primary growth goal.'],
                ['02', 'Confirm your ₹1 slot', 'Receive a ₹1 UPI link on WhatsApp after we review your details.'],
                ['03', 'Short discovery call', 'Share your business details on a short call with our team.'],
                ['04', 'Receive your plan', 'Receive your strategy and calendar within 5 working days.'],
                ['05', '30-day trial', 'Use it for 30 days, then decide whether to continue with us.'],
              ].map(([number, title, description]) => (
                <article className={`${styles.stepCard} ${number === '04' ? styles.stepCardHighlight : ''}`} key={number}>
                  <span className={styles.stepNumber}>{number}</span>{number === '04' && <small>5 Days</small>}
                  <h3>{title}</h3><p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.sectionMuted} id="lead-form">
          <div className={`${styles.container} ${styles.conversionGrid}`}>
            <div className={styles.whyColumn}>
              <span className={styles.kicker}>Our Approach</span>
              <h2>Why Clearby Services</h2>
              <p className={styles.whyIntro}>We build practical, locally relevant social media roadmaps tailored for Maharashtra businesses—without agency jargon.</p>
              <div className={styles.trustCards}>
                {[
                  ['Built Around Your Local Market', 'Planned around your industry, business goals and local audience.'],
                  ['Actionable & Easy to Execute', 'Simple language and practical ideas your team can act on.'],
                  ['Zero-Risk Trial Experience', 'A chance to experience our work before committing to a paid service.'],
                ].map(([title, description], index) => <article className={styles.trustCard} key={title}><span className={styles.trustIcon}>{index === 0 ? <Icon name="pin" /> : index === 1 ? <Icon name="check" /> : <Icon name="shield" />}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}
              </div>
              <div className={styles.contactCard}>
                <strong>Need help before registering?</strong>
                <p>Reach out to our Maharashtra team:</p>
                <span>
                  <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phoneDisplay}</a> ·{' '}
                  <a href={CONTACT_INFO.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a> ·{' '}
                  <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
                </span>
              </div>
            </div>

            <div className={styles.formCard}>
              <div className={styles.formHeader}>
                <div><h2>Claim your ₹1 social media plan</h2><p>Takes less than 60 seconds · One offer per business in Maharashtra</p></div>
                <strong>₹1</strong>
              </div>
              <form className={styles.form} noValidate onSubmit={submitLead}>
                <div className={styles.formRow}>
                  <label className={styles.field}>Full name <b>*</b>
                    <input type="text" name="fullName" placeholder="e.g. Rohan Deshmukh" autoComplete="name" aria-invalid={Boolean(errors.fullName)} />
                    {errors.fullName && <span className={styles.fieldError}>{errors.fullName}</span>}
                  </label>
                  <label className={styles.field}>Business name <b>*</b>
                    <input type="text" name="businessName" placeholder="e.g. Suvarna Jewellers" aria-invalid={Boolean(errors.businessName)} />
                    {errors.businessName && <span className={styles.fieldError}>{errors.businessName}</span>}
                  </label>
                </div>
                <div className={styles.formRow}>
                  <label className={styles.field}>Mobile / WhatsApp number <b>*</b>
                    <span className={styles.phoneInput}><span>+91</span><input type="tel" name="mobile" inputMode="numeric" maxLength={15} placeholder="9876543210" autoComplete="tel-national" aria-invalid={Boolean(errors.mobile)} /></span>
                    {errors.mobile && <span className={styles.fieldError}>{errors.mobile}</span>}
                  </label>
                  <label className={styles.field}>Email address <b>*</b>
                    <input type="email" name="email" placeholder="rohan@business.in" autoComplete="email" aria-invalid={Boolean(errors.email)} />
                    {errors.email && <span className={styles.fieldError}>{errors.email}</span>}
                  </label>
                </div>
                <label className={styles.field}>City (Maharashtra) <b>*</b>
                  <input type="text" name="city" value={city} onChange={(event) => { setCity(event.target.value); setErrors((previous) => ({ ...previous, city: undefined })); }} placeholder="Type or tap your city in Maharashtra" aria-invalid={Boolean(errors.city)} />
                  <span className={styles.cityChips}>{cityOptions.map((option) => <button type="button" className={styles.cityChip} key={option} onClick={() => { setCity(option); setErrors((previous) => ({ ...previous, city: undefined })); }}>{option}</button>)}</span>
                  {errors.city && <span className={styles.fieldError}>{errors.city}</span>}
                </label>
                <div className={styles.formRow}>
                  <label className={styles.field}>Industry <b>*</b>
                    <select name="industry" value={industry} onChange={(event) => { setIndustry(event.target.value); setErrors((previous) => ({ ...previous, industry: undefined })); }} aria-invalid={Boolean(errors.industry)}>
                      <option value="">Select your industry</option>
                      {industries.map((item) => <option value={item.name} key={item.id}>{item.name}</option>)}
                      <option value="Other">Other business in Maharashtra</option>
                    </select>
                    {errors.industry && <span className={styles.fieldError}>{errors.industry}</span>}
                  </label>
                  <label className={styles.field}>Instagram, Facebook or website <small>(optional)</small>
                    <input type="text" name="socialLink" placeholder="instagram.com/yourbusiness" />
                  </label>
                </div>
                <fieldset className={styles.goalField}>
                  <legend>Main goal <b>*</b></legend>
                  <div className={styles.goalGrid}>
                    {['More enquiries', 'Brand awareness', 'Footfall or bookings', 'Admissions'].map((goal) => (
                      <label className={mainGoal === goal ? styles.goalOptionSelected : styles.goalOption} key={goal}>
                        <input type="radio" name="mainGoal" value={goal} checked={mainGoal === goal} onChange={() => setMainGoal(goal)} />{goal}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className={styles.consent}>
                  <input type="checkbox" name="consent" aria-invalid={Boolean(errors.consent)} />
                  <span>I agree to the <button type="button" onClick={openTerms}>Terms &amp; Conditions</button> and Privacy Policy, and to be contacted by Clearby Services by call, WhatsApp or email about this offer.</span>
                </label>
                {errors.consent && <span className={styles.fieldError}>{errors.consent}</span>}
                <p className={styles.formNote}>Your details are sent securely · No payment is collected with this form</p>
                <button className={styles.submitButton} type="submit" disabled={isSubmitting || isSubmitted}>
                  {isSubmitting ? 'Sending...' : isSubmitted ? 'Request Sent' : 'Send My ₹1 Plan Request'} <Icon name="arrow" />
                </button>
                {status && <p className={status.type === 'success' ? styles.successStatus : styles.errorStatus} role={status.type === 'success' ? 'status' : 'alert'} aria-live="polite">{status.message}</p>}
              </form>
            </div>
          </div>
        </section>

        <section className={styles.sectionWhite}>
          <div className={styles.containerNarrow}>
            <div className={styles.sectionHeading}><span className={styles.kicker}>Clear Answers</span><h2>Frequently asked questions</h2></div>
            <div className={styles.faqList}>
              {faqs.map((faq, index) => (
                <article className={styles.faqItem} key={faq.question}>
                  <button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                    <span>{faq.question}</span><Icon name="chevron" />
                  </button>
                  {openFaq === index && <p>{faq.answer}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.finalCta}>
          <div className={styles.containerNarrow}>
            <span>Less than a cup of chai · A full month of content planning</span>
            <h2>Plan your next 30 days today.</h2>
            <a className={styles.primaryButton} href="#lead-form">Get My Plan for ₹1 <Icon name="arrow" /></a>
            <p>30-day trial · No automatic charges · No obligation to continue</p>
          </div>
        </section>
      </main>

     <footer className={styles.footer} ref={termsRef}>
        <div className={styles.containerNarrow}>
          <div className={styles.termsBox}>
            <button type="button" className={styles.termsToggle} aria-expanded={termsOpen} onClick={() => setTermsOpen(!termsOpen)}>
              <span>Terms and Conditions (15 Points — Please Read)</span><Icon name="chevron" />
            </button>
            {termsOpen && <ol className={styles.termsList}>{terms.map(([label, text]) => <li key={label}><strong>{label}:</strong> {text}</li>)}</ol>}
          </div>

          <div className={styles.footerBrandBlock}>
            <div className={styles.footerBrandHeader}>
              <Image
                className={styles.footerLogo}
                src="/1-rupee-plan/logo.png"
                alt="Clearby Services"
                width={58}
                height={58}
              />
              <div className={styles.footerBrandCopy}>
                <strong className={styles.footerBrandName}>
                  Clearby <span>Services</span>
                </strong>
                <small className={styles.footerBrandTagline}>Maharashtra Business Growth</small>
              </div>
            </div>

            <ul className={styles.footerContactList}>
              <li>
                <Icon name="mail" size={18} />
                <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
              </li>
              <li>
                <Icon name="phone" size={18} />
                <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phoneDisplay}</a>
              </li>
              <li>
                <Icon name="pin" size={18} />
                <span>
                  VJ Indilife Sus-Pashan Road,<br />
                  Vardayani Society, Sutarwadi,<br />
                  Pashan Pune, Maharashtra 411021
                </span>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      <div className={`${styles.stickyBar} ${showStickyBar ? styles.stickyBarVisible : ''}`}>
        <div><small>30-Day Social Plan</small><strong>₹1 Only <span>· No auto-charge</span></strong></div>
        <a className={styles.headerButton} href="#lead-form">Get Started <Icon name="arrow" size={16} /></a>
      </div>
    </div>
  );
}