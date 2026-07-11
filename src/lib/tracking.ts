// Client-side ad + funnel tracking.
//
// Fires standard events to the TikTok Pixel and Meta (Facebook) Pixel so the
// ad platforms can optimize delivery toward buyers and power retargeting.
// Also captures UTM/traffic-source params on the landing page and attaches
// them (plus a stable per-visitor session id) to later funnel events.
//
// Pixel IDs are PUBLIC, so they live in code. Fill these in with your real
// IDs (or set VITE_TIKTOK_PIXEL_ID / VITE_META_PIXEL_ID at build time).

const TIKTOK_PIXEL_ID =
  (import.meta.env.VITE_TIKTOK_PIXEL_ID as string | undefined)?.trim() || "";
const META_PIXEL_ID =
  (import.meta.env.VITE_META_PIXEL_ID as string | undefined)?.trim() || "";

const SESSION_KEY = "earnaiway:track:session";
const UTM_KEY = "earnaiway:track:utm";

type Dict = Record<string, string>;

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    ttq?: any;
    fbq?: any;
    _fbq?: any;
    __eaiPixels?: boolean;
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const isBrowser = () => typeof window !== "undefined";

/** Stable anonymous id for this visitor's browser (used to stitch the funnel). */
export function getSessionId(): string {
  if (!isBrowser()) return "";
  let id = window.localStorage.getItem(SESSION_KEY);
  if (!id) {
    id =
      (crypto?.randomUUID?.() ??
        `s_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`);
    try {
      window.localStorage.setItem(SESSION_KEY, id);
    } catch {
      /* noop */
    }
  }
  return id;
}

const UTM_FIELDS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "ttclid", // TikTok click id
  "fbclid", // Meta click id
];

/**
 * Read UTM/click params from the current URL and persist them so they survive
 * the trip through checkout → Flutterwave → verify. Call once on the landing
 * page. Returns the merged, stored attribution.
 */
export function captureUtm(): Dict {
  if (!isBrowser()) return {};
  const stored = getUtm();
  try {
    const params = new URLSearchParams(window.location.search);
    let changed = false;
    for (const f of UTM_FIELDS) {
      const v = params.get(f);
      if (v && !stored[f]) {
        stored[f] = v.slice(0, 200);
        changed = true;
      }
    }
    if (!stored.referrer && document.referrer) {
      stored.referrer = document.referrer.slice(0, 300);
      changed = true;
    }
    if (changed) window.localStorage.setItem(UTM_KEY, JSON.stringify(stored));
  } catch {
    /* noop */
  }
  return stored;
}

export function getUtm(): Dict {
  if (!isBrowser()) return {};
  try {
    return JSON.parse(window.localStorage.getItem(UTM_KEY) || "{}") as Dict;
  } catch {
    return {};
  }
}

/** Inject the TikTok + Meta base pixels once. Safe to call on every page. */
export function initPixels() {
  if (!isBrowser() || window.__eaiPixels) return;
  window.__eaiPixels = true;

  if (TIKTOK_PIXEL_ID) {
    /* eslint-disable */
    (function (w: any, d: any, t: any) {
      w.TiktokAnalyticsObject = t;
      var ttq = (w[t] = w[t] || []);
      ttq.methods = [
        "page","track","identify","instances","debug","on","off","once","ready",
        "alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent",
      ];
      ttq.setAndDefer = function (e: any, n: any) {
        e[n] = function () {
          e.push([n].concat(Array.prototype.slice.call(arguments, 0)));
        };
      };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (e: any) {
        var n = ttq._i[e] || [];
        for (var r = 0; r < ttq.methods.length; r++) ttq.setAndDefer(n, ttq.methods[r]);
        return n;
      };
      ttq.load = function (e: any, n: any) {
        var r = "https://analytics.tiktok.com/i18n/pixel/events.js",
          o = (n && n.partner) as any;
        ttq._i = ttq._i || {};
        ttq._i[e] = [];
        ttq._i[e]._u = r;
        ttq._t = ttq._t || {};
        ttq._t[e] = +new Date();
        ttq._o = ttq._o || {};
        ttq._o[e] = n || {};
        var s = d.createElement("script");
        s.type = "text/javascript";
        s.async = true;
        s.src = r + "?sdkid=" + e + "&lib=" + t;
        var a = d.getElementsByTagName("script")[0];
        a.parentNode.insertBefore(s, a);
      };
      ttq.load(TIKTOK_PIXEL_ID);
      ttq.page();
    })(window, document, "ttq");
    /* eslint-enable */
  }

  if (META_PIXEL_ID) {
    /* eslint-disable */
    (function (f: any, b: any, e: any, v: any) {
      if (f.fbq) return;
      var n: any = (f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      });
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      var t = b.createElement(e);
      t.async = true;
      t.src = v;
      var s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
    /* eslint-enable */
  }
}

/** Canonical funnel events we track across landing + checkout. */
export type TrackEvent =
  | "ViewContent"
  | "Lead"
  | "InitiateCheckout"
  | "AddPaymentInfo"
  | "Purchase";

interface TrackParams {
  slug?: string;
  value?: number;
  currency?: string;
  contentName?: string;
  [key: string]: unknown;
}

/** Fire a standard event to both pixels (with attribution attached). */
export function track(event: TrackEvent, params: TrackParams = {}) {
  if (!isBrowser()) return;
  const payload = {
    content_type: "product",
    content_id: params.slug,
    content_name: params.contentName ?? params.slug,
    value: params.value,
    currency: params.currency,
  };

  try {
    if (window.ttq) window.ttq.track(event, payload);
  } catch {
    /* noop */
  }
  try {
    if (window.fbq) window.fbq("track", event, payload);
  } catch {
    /* noop */
  }
}
