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

export interface ReaderTheme {
  mode: "dark" | "sepia" | "light";
  fontScale: number; // 0.85 – 1.4
}

export interface ReaderState {
  bookId: string;
  lastPage: number;
  totalPages?: number;
  bookmarks: Bookmark[];
  highlights: Highlight[];
  theme: ReaderTheme;
  analyticsEnabled: boolean;
  updatedAt: number;
}

const DEFAULT: Omit<ReaderState, "bookId"> = {
  lastPage: 1,
  bookmarks: [],
  highlights: [],
  theme: { mode: "dark", fontScale: 1 },
  analyticsEnabled: true,
  updatedAt: 0,
};

function k(userId: string, bookId: string) {
  return `reader::${userId}::${bookId}`;
}

export async function loadState(userId: string, bookId: string): Promise<ReaderState> {
  const v = (await get<ReaderState>(k(userId, bookId))) ?? null;
  return v ?? { bookId, ...DEFAULT };
}

export async function saveState(userId: string, state: ReaderState): Promise<void> {
  state.updatedAt = Date.now();
  await set(k(userId, state.bookId), state);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
