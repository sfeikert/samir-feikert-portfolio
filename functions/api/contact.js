const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_SUBMIT_ELAPSED_MS = 1500;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol === 'https:' &&
      (host === 'samirfeikert.com' ||
        host === 'www.samirfeikert.com' ||
        host === 'samir-feikert-portfolio.pages.dev' ||
        host.endsWith('.samir-feikert-portfolio.pages.dev'))
    ) {
      return true;
    }
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (host === 'localhost' || host === '127.0.0.1')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (!isAllowedOrigin(origin)) {
    return jsonResponse({ ok: false, error: 'Ungültige Anfragequelle.' }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Ungültige Anfragedaten.' }, 400);
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse({ ok: false, error: 'Ungültige Anfragedaten.' }, 400);
  }

  // Honeypot: pretend success silently so bots don't retry
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return jsonResponse({ ok: true }, 200);
  }

  if (body.startedAt !== undefined) {
    const startedAt = Number(body.startedAt);
    if (Number.isFinite(startedAt) && Date.now() - startedAt < MIN_SUBMIT_ELAPSED_MS) {
      return jsonResponse(
        { ok: false, error: 'Bitte nimm dir kurz einen Moment zum Ausfüllen.' },
        400
      );
    }
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 1 || name.length > 120) {
    return jsonResponse({ ok: false, error: 'Bitte gib deinen Namen an.' }, 400);
  }
  if (email.length > 200 || !EMAIL_RE.test(email)) {
    return jsonResponse(
      { ok: false, error: 'Bitte gib eine gültige E-Mail-Adresse ein.' },
      400
    );
  }
  if (message.length < 5 || message.length > 4000) {
    return jsonResponse(
      { ok: false, error: 'Bitte schreibe eine Nachricht (mindestens 5 Zeichen).' },
      400
    );
  }

  if (!env?.RESEND_API_KEY) {
    return jsonResponse(
      {
        ok: false,
        error:
          'Der E-Mail-Dienst ist noch nicht aktiviert. Bitte schreibe mir kurz direkt an mail@samirfeikert.com.',
      },
      503
    );
  }

  const cleanSubjectName = name.replace(/[\r\n]+/g, ' ').slice(0, 80);
  const textBody = [
    `Neue Anfrage über samirfeikert.com`,
    ``,
    `Name: ${name}`,
    `E-Mail: ${email}`,
    ``,
    `Nachricht:`,
    message,
  ].join('\n');

  const htmlBody = [
    `<div style="font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',sans-serif;color:#000;line-height:1.55;max-width:600px;">`,
    `<p style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#616161;margin:0 0 16px;">Neue Anfrage · samirfeikert.com</p>`,
    `<p style="margin:0 0 6px;"><strong>Name:</strong> ${escapeHtml(name)}</p>`,
    `<p style="margin:0 0 16px;"><strong>E-Mail:</strong> <a href="mailto:${escapeHtml(email)}" style="color:#000;">${escapeHtml(email)}</a></p>`,
    `<div style="border-top:1px solid #e5e5e5;padding-top:16px;white-space:pre-line;">${escapeHtml(message)}</div>`,
    `</div>`,
  ].join('');

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Samir Feikert Website <mail@samirfeikert.com>',
        to: ['mail@samirfeikert.com'],
        reply_to: email,
        subject: `Projektanfrage — ${cleanSubjectName}`,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!resendRes.ok) {
      return jsonResponse(
        {
          ok: false,
          error:
            'Die Nachricht konnte gerade nicht zugestellt werden. Bitte nutze direkt den E-Mail-Link.',
        },
        502
      );
    }

    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse(
      {
        ok: false,
        error:
          'Verbindungsfehler zum Mail-Server. Bitte nutze kurz direkt den E-Mail-Link.',
      },
      502
    );
  }
}
