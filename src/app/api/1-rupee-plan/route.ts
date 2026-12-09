import { NextResponse } from 'next/server';
import { Resend } from 'resend';

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY is not configured in environment variables.');
    return NextResponse.json(
      { success: false, error: 'Email service is not configured on the server.' },
      { status: 500 }
    );
  }

  let body: Record<string, unknown>;

  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ success: false, error: 'Request body must be a JSON object.' }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const field = (name: string) => {
    const value = body[name];
    return typeof value === 'string' ? value.trim() : '';
  };

  const lead = {
    fullName: field('fullName'),
    businessName: field('businessName'),
    phone: field('phone'),
    email: field('email'),
    city: field('city'),
    industry: field('industry'),
    socialLink: field('socialLink'),
    mainGoal: field('mainGoal'),
  };

  const requiredFields = ['fullName', 'businessName', 'phone', 'email', 'city', 'industry', 'mainGoal'] as const;
  const missingFields = requiredFields.filter((name) => !lead[name]);

  if (missingFields.length > 0) {
    return NextResponse.json(
      { success: false, error: `Missing required fields: ${missingFields.join(', ')}.` },
      { status: 400 }
    );
  }

  const phoneDigits = lead.phone.replace(/\D/g, '');
  const indianPhone =
    phoneDigits.startsWith('91') && phoneDigits.length === 12
      ? phoneDigits.slice(2)
      : phoneDigits;

  if (!/^[6-9]\d{9}$/.test(indianPhone)) {
    return NextResponse.json({ success: false, error: 'Phone must be a valid 10-digit Indian mobile number.' }, { status: 400 });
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
    const { error } = await resend.emails.send({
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

    if (error) {
      console.error('Resend failed to send campaign lead:', error);
      return NextResponse.json({ success: false, error: 'Unable to send your request right now.' }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error sending campaign lead:', error);
    return NextResponse.json({ success: false, error: 'Unable to send your request right now.' }, { status: 500 });
  }
}