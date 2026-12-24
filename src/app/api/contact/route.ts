import { NextResponse } from "next/server";
import { z } from "zod";
import { getPortfolioContent } from "@/lib/portfolio-content";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z.string().trim().max(40).optional(),
  topic: z.string().trim().min(1).max(120),
  timeline: z.string().trim().min(1).max(60),
  notes: z.string().trim().min(5, "Please add a short note about what you're working on.").max(4000),
  website: z.string().max(200).optional(), // Honeypot field
});

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const rateLimiter = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const timestamps = (rateLimiter.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateLimiter.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimiter.set(ip, timestamps);
  return false;
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "unknown";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { message: "Too many messages sent recently. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request payload." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Please check your details and try again.";
    return NextResponse.json({ message: firstIssue }, { status: 400 });
  }

  // Silently accept honeypot bot submissions without sending email
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        configured: false,
        message: "Email delivery is not configured yet. Use Copy note or email directly.",
      },
      { status: 503 },
    );
  }

  const content = await getPortfolioContent();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || content.profile.email;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || `${content.profile.name} Portfolio <onboarding@resend.dev>`;

  const { name, email, phone, topic, timeline, notes } = parsed.data;
  const subject = `[Portfolio] ${topic} — ${name}`;

  const text = [
    `New inquiry from ${content.site.name} portfolio`,
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    ...(phone ? [`Phone / WhatsApp: ${phone}`] : []),
    `Topic: ${topic}`,
    `Timeline: ${timeline}`,
    "",
    "Message:",
    notes,
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
      <div style="padding: 20px 24px; background: #0f172a; color: #f8fafc; border-radius: 12px 12px 0 0;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #67e8f9; font-weight: 700;">
          New Portfolio Inquiry
        </p>
        <h1 style="margin: 8px 0 0; font-size: 20px; font-weight: 700;">${escapeHtml(topic)}</h1>
      </div>
      <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; background: #ffffff;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b; width: 120px;">From</td>
            <td style="padding: 6px 0; font-weight: 600;">${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</td>
          </tr>
          ${
            phone
              ? `<tr>
            <td style="padding: 6px 0; color: #64748b;">Phone / WhatsApp</td>
            <td style="padding: 6px 0; font-weight: 600;">${escapeHtml(phone)}</td>
          </tr>`
              : ""
          }
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Timeline</td>
            <td style="padding: 6px 0; font-weight: 600;">${escapeHtml(timeline)}</td>
          </tr>
        </table>
        <div style="margin-top: 20px; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; white-space: pre-wrap; font-size: 14px; line-height: 1.65; color: #334155;">${escapeHtml(notes)}</div>
        <p style="margin: 20px 0 0; font-size: 12px; color: #64748b;">
          Hit reply to respond directly to ${escapeHtml(name)}.
        </p>
      </div>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: email,
      subject,
      text,
      html,
    }),
  });

  const payload = (await response.json().catch(() => null)) as { id?: string; message?: string } | null;

  if (!response.ok) {
    return NextResponse.json(
      { message: payload?.message || "Could not send message right now. Please try emailing directly." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, id: payload?.id });
}
