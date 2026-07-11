// Local-only entitlement & demo-access store. Replace with Cloud-backed
// queries once payments + auth land. All state lives in localStorage so the
// admin dashboard and reader can both read it without a backend.

export interface Entitlement {
  bookSlug: string;
  accessId: string;
  email?: string;
  grantedAt: number;
  source: "demo" | "manual" | "purchase";
}

const KEY = "earnaiway:entitlements";
const ADMIN_KEY = "earnaiway:admin:session";
const ADMIN_PASS_KEY = "earnaiway:admin:pass";
const DEFAULT_PASS = "admin"; // demo-only; replace with real auth when Cloud is on

function read(): Entitlement[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function write(list: Entitlement[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(list));
}

export function listEntitlements(): Entitlement[] {
  return read();
}

export function hasEntitlement(bookSlug: string): boolean {
  return read().some((e) => e.bookSlug === bookSlug);
}

export function generateAccessId(): string {
  const rand = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  return `EAI-${rand}`;
}

export function grantEntitlement(input: {
  bookSlug: string;
  email?: string;
  accessId?: string;
  source?: Entitlement["source"];
}): Entitlement {
  const list = read();
  const existing = list.find((e) => e.bookSlug === input.bookSlug && e.email === input.email);
  if (existing) return existing;
  const ent: Entitlement = {
    bookSlug: input.bookSlug,
    email: input.email,
    accessId: input.accessId ?? generateAccessId(),
    grantedAt: Date.now(),
    source: input.source ?? "demo",
  };
  list.push(ent);
  write(list);
  return ent;
}

export function revokeEntitlement(accessId: string) {
  write(read().filter((e) => e.accessId !== accessId));
}

// ---- Admin session ----
// The admin passphrase is verified SERVER-SIDE against the
// ADMIN_DASHBOARD_PASSPHRASE secret (see verifyAdminPassphrase). This module
// only tracks the unlocked flag for the current browser session.
export function isAdminSignedIn(): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(ADMIN_KEY) === "1";
}

export function markAdminSignedIn() {
  if (typeof window !== "undefined") window.sessionStorage.setItem(ADMIN_KEY, "1");
}

export function signOutAdmin() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ADMIN_KEY);
}
