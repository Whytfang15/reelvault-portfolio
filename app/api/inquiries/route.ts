import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { Resend } from 'resend';

// Basic in-memory rate limiter: max 5 requests per 10 minutes per IP
interface RateLimitEntry {
  count: number;
  resetAt: number;
}
const rateLimitMap = new Map<string, RateLimitEntry>();

function isRateLimited(ip: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  // Clean expired entries periodically
  if (rateLimitMap.size > 1000) {
    rateLimitMap.forEach((val, key) => {
      if (val.resetAt < now) {
        rateLimitMap.delete(key);
      }
    });
  }

  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }

  if (entry.count >= limit) {
    return true;
  }

  entry.count += 1;
  return false;
}

// HTML escape helper to prevent HTML injection in emails
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const InquirySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
  email: z.string().trim().email('Please enter a valid email address').max(254, 'Email cannot exceed 254 characters'),
  projectType: z.string().trim().min(1, 'Please select a production format').max(100),
  budget: z.string().trim().min(1, 'Please select a budget range').max(100),
  videoLink: z.string().trim().max(500, 'Reference link too long').optional().refine(
    (val) => {
      if (!val || val === '') return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Reference link must be a valid URL (starting with http:// or https://)' }
  ),
  message: z.string().trim().min(10, 'Editorial vision must be at least 10 characters').max(3000, 'Editorial vision cannot exceed 3000 characters'),
  honeypot: z.string().optional(),
  elapsedSeconds: z.number().optional(),
});

export async function POST(req: NextRequest) {
  try {
    // 1. IP extraction & Rate limiting
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
               req.headers.get('x-real-ip') ||
               'anonymous';

    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too many submissions from this connection. Please wait a few minutes before trying again.',
        },
        { status: 429 }
      );
    }

    // 2. Parse body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid request payload format.' },
        { status: 400 }
      );
    }

    // 3. Validate schema
    const parseResult = InquirySchema.safeParse(body);
    if (!parseResult.success) {
      const firstIssue = parseResult.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          error: firstIssue ? firstIssue.message : 'Invalid form data provided.',
          fieldErrors: parseResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parseResult.data;

    // 4. Spam heuristics: Honeypot check (bots typically fill all form inputs)
    if (data.honeypot && data.honeypot.trim().length > 0) {
      // Silently reject bot without tipping off
      return NextResponse.json(
        { success: false, error: 'Spam protection triggered.' },
        { status: 400 }
      );
    }

    // 5. Spam heuristics: Speed of submission check (under 1.5 seconds is impossible for human typing)
    if (typeof data.elapsedSeconds === 'number' && data.elapsedSeconds < 1.5) {
      return NextResponse.json(
        { success: false, error: 'Form submitted too rapidly. Please review and submit again.' },
        { status: 400 }
      );
    }

    // 6. Check email configuration
    const resendApiKey = process.env.RESEND_API_KEY;
    const recipientEmail = process.env.INQUIRY_TO_EMAIL || 'shivam.workroom@gmail.com';
    const fromEmail = process.env.INQUIRY_FROM_EMAIL || 'FONS Studio <onboarding@resend.dev>';

    if (!resendApiKey) {
      console.warn('[Inquiries] RESEND_API_KEY is not configured in server environment variables.');
      return NextResponse.json(
        {
          success: false,
          configured: false,
          error: 'Email delivery service is currently not configured on this environment. Please configure RESEND_API_KEY in the settings/environment to enable live dispatch.',
        },
        { status: 503 }
      );
    }

    // 7. Initialize Resend client lazily
    const resend = new Resend(resendApiKey);

    // 8. Prepare safe email content
    const sanitizedName = escapeHtml(data.name);
    const sanitizedEmail = escapeHtml(data.email);
    const sanitizedFormat = escapeHtml(data.projectType);
    const sanitizedBudget = escapeHtml(data.budget);
    const sanitizedVideoLink = data.videoLink ? escapeHtml(data.videoLink) : null;
    const sanitizedMessage = escapeHtml(data.message).replace(/\n/g, '<br/>');
    const submissionDate = new Date().toUTCString();

    const subject = `[FONS Inquiry] ${data.name} — ${data.projectType}`;

    const textContent = `
NEW EDITORIAL INQUIRY — FONS STUDIO
----------------------------------------
Date: ${submissionDate}
Creator / Channel: ${data.name}
Email Address: ${data.email}
Production Format: ${data.projectType}
Budget Range: ${data.budget}
Reference / Footage Drive: ${data.videoLink || 'None provided'}

Editorial Vision & Turnaround:
${data.message}

----------------------------------------
Reply directly to this email to respond to ${data.name} (${data.email}).
`;

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #141414; color: #f4f4f5; margin: 0; padding: 24px; }
    .card { background-color: #1a1a1a; border: 1px solid #333333; border-radius: 8px; max-width: 600px; margin: 0 auto; overflow: hidden; }
    .header { background: #008CFF; color: #ffffff; padding: 20px 24px; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; }
    .header p { margin: 4px 0 0 0; font-size: 12px; opacity: 0.9; }
    .content { padding: 24px; }
    .field { margin-bottom: 16px; }
    .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #a1a1aa; font-weight: 700; margin-bottom: 4px; }
    .value { font-size: 15px; color: #ffffff; font-weight: 500; }
    .value-box { background-color: #242424; border: 1px solid #3f3f46; border-radius: 6px; padding: 12px 16px; font-size: 14px; line-height: 1.6; color: #e4e4e7; }
    .badge { display: inline-block; background-color: #27272a; border: 1px solid #52525b; border-radius: 4px; padding: 4px 8px; font-size: 12px; font-weight: 600; color: #38bdf8; }
    .footer { border-top: 1px solid #27272a; padding: 16px 24px; font-size: 12px; color: #71717a; text-align: center; }
    a { color: #38bdf8; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>New Editorial Inquiry</h1>
      <p>Submitted via FONS Portfolio Website • ${submissionDate}</p>
    </div>
    <div class="content">
      <div class="field">
        <div class="label">Creator / Channel Name</div>
        <div class="value">${sanitizedName}</div>
      </div>
      <div class="field">
        <div class="label">Client Email</div>
        <div class="value"><a href="mailto:${sanitizedEmail}">${sanitizedEmail}</a></div>
      </div>
      <div style="display: flex; gap: 16px; margin-bottom: 16px;">
        <div style="flex: 1;">
          <div class="label">Production Format</div>
          <div class="value"><span class="badge">${sanitizedFormat}</span></div>
        </div>
        <div style="flex: 1;">
          <div class="label">Budget Range</div>
          <div class="value"><span class="badge" style="color: #4ade80;">${sanitizedBudget}</span></div>
        </div>
      </div>
      <div class="field">
        <div class="label">Reference Video or Raw Footage Drive</div>
        <div class="value">
          ${
            sanitizedVideoLink
              ? `<a href="${sanitizedVideoLink}" target="_blank" rel="noopener noreferrer">${sanitizedVideoLink}</a>`
              : '<span style="color: #71717a; font-style: italic;">None provided</span>'
          }
        </div>
      </div>
      <div class="field">
        <div class="label">Editorial Vision & Target Turnaround</div>
        <div class="value-box">${sanitizedMessage}</div>
      </div>
    </div>
    <div class="footer">
      Hit <strong>Reply</strong> to respond directly to <strong>${sanitizedName}</strong> (<a href="mailto:${sanitizedEmail}">${sanitizedEmail}</a>).
    </div>
  </div>
</body>
</html>
`;

    // 9. Send email via Resend
    const sendResult = await resend.emails.send({
      from: fromEmail,
      to: recipientEmail,
      replyTo: data.email,
      subject: subject,
      text: textContent,
      html: htmlContent,
    });

    if (sendResult.error) {
      console.error('[Inquiries] Resend dispatch error:', sendResult.error);
      return NextResponse.json(
        {
          success: false,
          error: `Email delivery failed: ${sendResult.error.message || 'Provider rejected email dispatch.'}`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Inquiry delivered successfully.',
      inquiryId: sendResult.data?.id,
    });
  } catch (error: unknown) {
    console.error('[Inquiries] Unhandled submission exception:', error);
    const message = error instanceof Error ? error.message : 'Unknown server error occurred.';
    return NextResponse.json(
      {
        success: false,
        error: `Failed to process inquiry: ${message}`,
      },
      { status: 500 }
    );
  }
}
