import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

const MAX_NAME_LEN = 100
const MAX_EMAIL_LEN = 254
const MAX_SUBJECT_LEN = 150
const MAX_MESSAGE_LEN = 4000

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX_REQUESTS = 5
const ipRequestLog = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const cutoff = now - RATE_LIMIT_WINDOW_MS
  const recent = (ipRequestLog.get(ip) ?? []).filter((ts) => ts > cutoff)

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestLog.set(ip, recent)
    return true
  }

  recent.push(now)
  ipRequestLog.set(ip, recent)

  // Periodically prune stale entries to keep memory bounded
  if (ipRequestLog.size > 500) {
    for (const [key, timestamps] of ipRequestLog.entries()) {
      const alive = timestamps.filter((ts) => ts > cutoff)
      if (alive.length === 0) ipRequestLog.delete(key)
      else ipRequestLog.set(key, alive)
    }
  }
  return false
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function createTransporter() {
  const host = process.env.SMTP_HOST?.trim()
  const port = Number(process.env.SMTP_PORT || 587)
  // Only use implicit TLS on connect when explicitly set to "true"
  const secure = process.env.SMTP_SECURE === 'true'
  const user = process.env.SMTP_USER?.trim()
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) {
    throw new Error('SMTP configuration is incomplete in environment variables.')
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass },
  })
}

export async function POST(request: Request) {
  try {
    // Reject cross-origin form submissions when Origin header is present
    const origin = request.headers.get('origin')
    const host = request.headers.get('host')
    if (origin && host) {
      try {
        const originHost = new URL(origin).host
        if (originHost !== host) {
          return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 })
        }
      } catch {
        return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 })
      }
    }

    const forwardedFor = request.headers.get('x-forwarded-for')
    const clientIp = forwardedFor?.split(',')[0]?.trim() || 'unknown'
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please wait a few minutes before trying again.' },
        { status: 429 }
      )
    }

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
    }

    const name = String(body.name ?? '').trim()
    const email = String(body.email ?? '').trim()
    const subject =
      String(body.subject ?? 'Portfolio OS Inquiry').trim() || 'Portfolio OS Inquiry'
    const message = String(body.message ?? '').trim()

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required.' },
        { status: 400 }
      )
    }

    if (
      name.length > MAX_NAME_LEN ||
      email.length > MAX_EMAIL_LEN ||
      subject.length > MAX_SUBJECT_LEN ||
      message.length > MAX_MESSAGE_LEN
    ) {
      return NextResponse.json(
        { error: 'One or more fields exceed the maximum allowed length.' },
        { status: 400 }
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    const toEmail = process.env.CONTACT_TO_EMAIL || process.env.SMTP_USER
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL || `"Portfolio OS" <${process.env.SMTP_USER}>`

    if (!toEmail) {
      return NextResponse.json(
        { error: 'Recipient email address is not configured.' },
        { status: 500 }
      )
    }

    const transporter = createTransporter()

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject: `[DossierOS Contact] ${subject.replace(/[\r\n]+/g, ' ')}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
      html: `
    <div style="font-family: sans-serif; line-height: 1.6; color: #111827;">
      <h2 style="margin-bottom: 12px;">New DossierOS Contact Message</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
      <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
    </div>
  `,
    })

    return NextResponse.json({ ok: true, message: 'Email sent successfully.' })
  } catch (err: unknown) {
    console.error('Nodemailer send error:', err)
    const errorMessage =
      err instanceof Error
        ? 'Some error occurred from server side, please try again later.'
        : 'Failed to send email.'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}