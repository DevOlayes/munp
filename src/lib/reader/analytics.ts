// Reader analytics — local event log with a sync stub.
// Events are stored under `reader-events::<userId>::<bookId>` and capped at 2000.

import { get, set } from "idb-keyval";

export type ReaderEventType =
  | "session_start"
  | "session_end"
  | "page_view"
  | "chapter_complete"
  | "bookmark_create"
  | "bookmark_remove"
  | "highlight_create"
  | "search_query"
  | "toc_jump"
  | "quiz_open"
  | "activity_open"
  | "challenge_open"
  | "reader_close";

export interface ReaderEvent {
  type: ReaderEventType;
  bookId: string;
  ts: number;
  data?: Record<string, unknown>;
}

const CAP = 2000;

function k(userId: string, bookId: string) {
  return `reader-events::${userId}::${bookId}`;
}

export async function logEvent(
  userId: string,
  bookId: string,
  type: ReaderEventType,
  data?: Record<string, unknown>,
  enabled = true,
): Promise<void> {
  if (!enabled) return;
  const events = (await get<ReaderEvent[]>(k(userId, bookId))) ?? [];
  events.push({ type, bookId, ts: Date.now(), data });
  if (events.length > CAP) events.splice(0, events.length - CAP);
  await set(k(userId, bookId), events);
  // TODO: when Cloud is enabled, batch-flush these to a server function.
}

export async function getEvents(userId: string, bookId: string): Promise<ReaderEvent[]> {
  return (await get<ReaderEvent[]>(k(userId, bookId))) ?? [];
}

export interface ReaderSummary {
  totalMs: number;
  sessions: number;
  uniquePagesViewed: number;
  pageViews: number;
  highlights: number;
  bookmarks: number;
  lastReadAt: number | null;
}

export async function summarise(userId: string, bookId: string): Promise<ReaderSummary> {
  const evs = await getEvents(userId, bookId);
  let totalMs = 0;
  let sessions = 0;
  let openTs: number | null = null;
  const pages = new Set<number>();
  let pageViews = 0;
  let highlights = 0;
  let bookmarks = 0;
  let lastReadAt: number | null = null;
  for (const e of evs) {
    lastReadAt = e.ts;
    if (e.type === "session_start") {
      openTs = e.ts;
      sessions++;
    } else if (e.type === "session_end" && openTs != null) {
      totalMs += Math.max(0, e.ts - openTs);
      openTs = null;
    } else if (e.type === "page_view") {
      pageViews++;
      const p = (e.data?.page as number) ?? 0;
      if (p) pages.add(p);
    } else if (e.type === "highlight_create") highlights++;
    else if (e.type === "bookmark_create") bookmarks++;
  }
  return { totalMs, sessions, uniquePagesViewed: pages.size, pageViews, highlights, bookmarks, lastReadAt };
}
