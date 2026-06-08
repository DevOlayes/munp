// Local-first persistence for reader state.
// Keyed by `${userId}::${bookId}`. Swap `userId` for a real auth user id later;
// today we use the literal string "guest" so the entire reader works without backend.

import { get, set } from "idb-keyval";

export interface Highlight {
  id: string;
  page: number;
  color: "yellow" | "green" | "pink" | "blue";
  text: string;
  note?: string;
  createdAt: number;
}

export interface Bookmark {
  id: string;
  page: number;
  label?: string;
  createdAt: number;
}

export interface Note {
  id: string;
  page: number;
  body: string;
  createdAt: number;
  updatedAt: number;
}

export interface ReaderTheme {
  mode: "dark" | "sepia" | "light";
  fontScale: number; // 0.85 – 1.4
  brightness: number; // 0.4 – 1
  pageTurn: "slide" | "fade" | "instant";
}

export interface ReaderState {
  bookId: string;
  lastPage: number;
  totalPages?: number;
  bookmarks: Bookmark[];
  highlights: Highlight[];
  notes: Note[];
  theme: ReaderTheme;
  analyticsEnabled: boolean;
  coachmarksSeen: boolean;
  updatedAt: number;
}

const DEFAULT: Omit<ReaderState, "bookId"> = {
  lastPage: 1,
  bookmarks: [],
  highlights: [],
  notes: [],
  theme: { mode: "light", fontScale: 1, brightness: 1, pageTurn: "slide" },
  analyticsEnabled: true,
  coachmarksSeen: false,
  updatedAt: 0,
};

function k(userId: string, bookId: string) {
  return `reader::${userId}::${bookId}`;
}

export async function loadState(userId: string, bookId: string): Promise<ReaderState> {
  const v = (await get<Partial<ReaderState>>(k(userId, bookId))) ?? null;
  if (!v) return { bookId, ...DEFAULT };
  // migrate older shapes
  return {
    bookId,
    lastPage: v.lastPage ?? 1,
    totalPages: v.totalPages,
    bookmarks: v.bookmarks ?? [],
    highlights: v.highlights ?? [],
    notes: v.notes ?? [],
    theme: {
      mode: v.theme?.mode ?? "light",
      fontScale: v.theme?.fontScale ?? 1,
      brightness: v.theme?.brightness ?? 1,
      pageTurn: v.theme?.pageTurn ?? "slide",
    },
    analyticsEnabled: v.analyticsEnabled ?? true,
    coachmarksSeen: v.coachmarksSeen ?? false,
    updatedAt: v.updatedAt ?? 0,
  };
}

export async function saveState(userId: string, state: ReaderState): Promise<void> {
  state.updatedAt = Date.now();
  await set(k(userId, state.bookId), state);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
