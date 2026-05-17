// Reader manifest — describes a book's logical structure (chapters, quizzes,
// activities, challenges) independent of what the PDF outline contains.

export type TocItemType = "quiz" | "activity" | "challenge" | "resource";

export interface TocItem {
  title: string;
  page: number;
  type: TocItemType;
}

export interface TocChapter {
  title: string;
  page: number;
  items: TocItem[];
}

export interface BookManifest {
  chapters: TocChapter[];
}

export async function loadManifest(url: string): Promise<BookManifest> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load manifest: ${res.status}`);
  return res.json();
}
