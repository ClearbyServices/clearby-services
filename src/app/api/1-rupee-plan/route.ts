import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { supabase } from '@/lib/supabaseClient'; // Update path if your supabase.ts is in another folder

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const VALID_GOALS = new Set([
  'More enquiries',
  'Brand awareness',
  'Footfall or bookings',
  'Admissions',
]);

export async function POST(request: Request) {
  let body: Record<string, unknown>;

  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json(
        { success: false, error: 'Request body must be a JSON object.' },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: 'Request body must be valid JSON.' },
      { status: 400 }
    );
  }

  const field = (name: string) => {
    const value = body[name];
    return typeof value === 'string' ? value.trim() : '';
  };

  const lead = {
    fullName: field('fullName'),
    businessName: field('businessName'),
    phone: field('phone'),
    email: field('email').toLowerCase(),
    city: field('city'),
    industry: field('industry'),
    socialLink: field('socialLink'),
    mainGoal: field('mainGoal'),
    utmSource: field('utmSource') || 'meta_ads',
    utmMedium: field('utmMedium') || null,
    utmCampaign: field('utmCampaign') || null,
  };

  const requiredFields = [
    'fullName',
    'businessName',
    'phone',
    'email',
    'city',
    'industry',
    'mainGoal',
  ] as const;
  const missingFields = requiredFields.filter((name) => !lead[name]);

  if (missingFields.length > 0) {
    return NextResponse.json(
      { success: false, error: `Missing required fields: ${missingFields.join(', ')}.` },
      { status: 400 }
    );
  }

  if (!VALID_GOALS.has(lead.mainGoal)) {
    return NextResponse.json(
      { success: false, error: 'Invalid main goal selected.' },
      { status: 400 }
    );
  }

  if (body.agreedToTerms === false) {
    return NextResponse.json(
      { success: false, error: 'You must agree to the Terms & Conditions.' },
      { status: 400 }
    );
  }

  const phoneDigits = lead.phone.replace(/\D/g, '');
  const indianPhone =
    phoneDigits.startsWith('91') && phoneDigits.length === 12
      ? phoneDigits.slice(2)
      : phoneDigits;

  if (!/^[6-9]\d{9}$/.test(indianPhone)) {
    return NextResponse.json(
      { success: false, error: 'Phone must be a valid 10-digit Indian mobile number.' },
      { status: 400 }
    );
  }

  const formattedPhone = `+91${indianPhone}`;

  // 1. Insert into Supabase
  const { error: dbError } = await supabase.from('one_rupee_plan_leads').insert([
    {
      full_name: lead.fullName,
      business_name: lead.businessName,
      phone: formattedPhone,
      email: lead.email,
      city: lead.city,
      industry: lead.industry,
      social_or_website_url: lead.socialLink || null,
      main_goal: lead.mainGoal,
      agreed_to_terms: true,
      utm_source: lead.utmSource,
      utm_medium: lead.utmMedium,
      utm_campaign: lead.utmCampaign,
    },
  ]);

  if (dbError) {
    console.error('Supabase failed to insert campaign lead:', dbError);
    return NextResponse.json(
      { success: false, error: 'Unable to save your request right now. Please try again.' },
      { status: 500 }
    );
  }

  // 2. Send Email Notification via Resend
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY is not configured; lead saved to Supabase without email alert.');
    return NextResponse.json({ success: true }, { status: 200 });
  }

  const fields: Array<[string, string]> = [
    ['Full name', lead.fullName],
    ['Business name', lead.businessName],
    ['Phone', `+91 ${indianPhone}`],
    ['Email', lead.email],
    ['City', lead.city],
    ['Industry', lead.industry],
    ['Social link', lead.socialLink || 'Not provided'],
    ['Main goal', lead.mainGoal],
  ];

  const rows = fields
    .map(
      ([label, value]) =>
        `<tr><th style="padding:10px;border:1px solid #ddd;text-align:left;background:#f7f7f7">${escapeHtml(label)}</th><td style="padding:10px;border:1px solid #ddd">${escapeHtml(value)}</td></tr>`
    )
    .join('');

  const whatsappUrl = `https://wa.me/91${indianPhone}`;
  const recipientEmail = process.env.CONTACT_EMAIL || 'clearbyservices@gmail.com';
  const resend = new Resend(apiKey);

  try {
    const { error: emailError } = await resend.emails.send({
      from: 'Clearby Services Leads <onboarding@resend.dev>',
      to: [recipientEmail],
      replyTo: lead.email,
      subject: `New ₹1 Social Media Plan Lead — ${lead.businessName.replace(/[\r\n]+/g, ' ')} (${lead.city.replace(/[\r\n]+/g, ' ')})`,
      html: `
        <h2>New ₹1 Social Media Plan Lead</h2>
        <table style="border-collapse:collapse;width:100%;max-width:700px;font-family:Arial,sans-serif">
          <tbody>${rows}</tbody>
        </table>
        <p><a href="${whatsappUrl}">Message ${escapeHtml(lead.fullName)} on WhatsApp</a></p>
      `,
    });

    if (emailError) {
      console.error('Resend failed to send campaign lead (lead saved in Supabase):', emailError);
    }
  } catch (error) {
    console.error('Error sending campaign lead email (lead saved in Supabase):', error);
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
