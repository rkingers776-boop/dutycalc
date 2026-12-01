/**
 * POST /api/subscribe
 *
 * Why this route exists:
 *
 * The production site carries a CSP **response header** that this repo does not
 * own - `connect-src 'self'`, `form-action 'self'`. A meta tag cannot loosen a
 * header, because the browser intersects every policy it receives. That blocked
 * both browser-side paths to any external form backend at once.
 *
 * A same-origin path satisfies both directives, and the worker stores a
 * confirmed subscription in the site's own KV namespace.
 *
 * Storage:
 *   env.SUBSCRIBERS          required Cloudflare KV namespace binding.
 *                            Subscriber addresses never leave the site owner's
 *                            Cloudflare account. A missing binding fails closed
 *                            rather than silently forwarding addresses to a
 *                            third-party form provider.
 *
 * Why no 502 anywhere below: on the production custom domain the edge replaces
 * any 502 this Function returns with its own plain-text "error code: 502" page,
 * body and content-type both gone. Measured against 200/400/429/500/503, which
 * all pass through intact - 502 is the one status that gets rewritten. The
 * browser then cannot read the JSON and cannot tell rate limiting apart from a
 * dropped connection, so upstream failures answer 503 and a rate limit answers
 * 429, matching what actually happened.
 */

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const RATE_LIMIT_SECONDS = 60;

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}

export async function onRequestPost(context) {
  try {
    return await handleSubscribe(context);
  } catch (err) {
    // Anything that escapes would otherwise surface as the platform's HTML 502
    // page, which says nothing about what broke.
    return json({
      success: 'false',
      message: 'Subscription service is temporarily unavailable'
    }, 500);
  }
}

async function shortHash(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).slice(0, 12)
    .map(function (part) { return part.toString(16).padStart(2, '0'); }).join('');
}

// This is deliberately short-lived and stores only a one-way token. KV does
// not offer a suitable atomic counter for a no-dependency Pages Function, but
// a short cooldown blocks ordinary scripted bursts without retaining IP data.
async function isRateLimited(kv, request) {
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return false;
  const key = 'subscribe-rate:' + await shortHash(ip);
  if (await kv.get(key)) return true;
  await kv.put(key, '1', { expirationTtl: RATE_LIMIT_SECONDS });
  return false;
}

async function handleSubscribe(context) {
  const request = context.request;
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  // A native form POST (the calculator CTA path) expects a page back, not JSON.
  const wantsHtml = (request.headers.get('accept') || '').indexOf('text/html') !== -1;

  let raw = '';
  let honeypot = '';
  try {
    if (contentType.indexOf('application/json') !== -1) {
      const data = await request.json();
      raw = data && data.email ? String(data.email) : '';
      honeypot = data && data._honey ? String(data._honey) : '';
    } else {
      const form = await request.formData();
      raw = String(form.get('email') || '');
      honeypot = String(form.get('_honey') || '');
    }
  } catch (err) {
    return finish(wantsHtml, request, { success: 'false', message: 'Unreadable request body' }, 400, 'failed');
  }

  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return finish(wantsHtml, request, { success: 'false', message: 'Enter a valid email address' }, 400, 'invalid');
  }

  // Do not reveal the honeypot to bots or create a record for them.
  if (honeypot) {
    return finish(wantsHtml, request, { success: 'true', message: 'subscribed' }, 200, 'ok');
  }

  const kv = context.env && context.env.SUBSCRIBERS;
  if (!kv || typeof kv.put !== 'function' || typeof kv.get !== 'function') {
    return finish(wantsHtml, request, {
      success: 'false',
      message: 'Subscription service is not configured'
    }, 503, 'failed');
  }

  try {
    if (await isRateLimited(kv, request)) {
      return finish(wantsHtml, request, {
        success: 'false',
        message: 'Please wait a minute before trying again'
      }, 429, 'failed');
    }
    await kv.put('sub:' + email, JSON.stringify({ subscribedAt: new Date().toISOString() }));
    return finish(wantsHtml, request, { success: 'true', message: 'subscribed', store: 'kv' }, 200, 'ok');
  } catch (err) {
    return finish(wantsHtml, request, {
      success: 'false',
      message: 'Subscription service is temporarily unavailable'
    }, 503, 'failed');
  }
}

// JSON for fetch callers, a redirect for native form posts.
function finish(wantsHtml, request, body, status, state) {
  if (!wantsHtml) return json(body, status);
  const target = new URL('/newsletter', request.url);
  target.searchParams.set('subscribe', state);
  return new Response(null, { status: 303, headers: { location: target.toString() } });
}

export async function onRequestGet() {
  return json({ success: 'false', message: 'Use POST' }, 405);
}
