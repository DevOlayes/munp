// Admin-uploaded PDFs + generated manifests, stored locally in IndexedDB.
// The reader resolves in this order:
//   1. Uploaded blob for the given slug (this file)
//   2. book.reader.pdfUrl (bundled demo)
//   3. Nothing readable

import { get, set, del, keys } from "idb-keyval";
import type { BookManifest } from "./manifest";

const PDF_KEY = (slug: string) => `upload::pdf::${slug}`;
const MANIFEST_KEY = (slug: string) => `upload::manifest::${slug}`;
const META_KEY = (slug: string) => `upload::meta::${slug}`;

export interface UploadMeta {
  slug: string;
  filename: string;
  size: number;
  uploadedAt: number;
  pageCount: number;
}

export async function saveUpload(slug: string, file: File, manifest: BookManifest, pageCount: number): Promise<UploadMeta> {
  const blob = new Blob([await file.arrayBuffer()], { type: "application/pdf" });
  await set(PDF_KEY(slug), blob);
  await set(MANIFEST_KEY(slug), manifest);
  const meta: UploadMeta = {
    slug,
    filename: file.name,
    size: file.size,
    uploadedAt: Date.now(),
    pageCount,
  };
  await set(META_KEY(slug), meta);
  return meta;
}

export async function getUploadBlob(slug: string): Promise<Blob | null> {
  return (await get<Blob>(PDF_KEY(slug))) ?? null;
}

export async function getUploadManifest(slug: string): Promise<BookManifest | null> {
  return (await get<BookManifest>(MANIFEST_KEY(slug))) ?? null;
}

export async function getUploadMeta(slug: string): Promise<UploadMeta | null> {
  return (await get<UploadMeta>(META_KEY(slug))) ?? null;
}

export async function deleteUpload(slug: string) {
  await Promise.all([del(PDF_KEY(slug)), del(MANIFEST_KEY(slug)), del(META_KEY(slug))]);
}

export async function listUploads(): Promise<UploadMeta[]> {
  const allKeys = await keys();
  const metaKeys = allKeys.filter((k): k is string => typeof k === "string" && k.startsWith("upload::meta::"));
  const metas = await Promise.all(metaKeys.map((k) => get<UploadMeta>(k)));
  return metas.filter((m): m is UploadMeta => !!m).sort((a, b) => b.uploadedAt - a.uploadedAt);
}

export async function saveManifestOnly(slug: string, manifest: BookManifest) {
  await set(MANIFEST_KEY(slug), manifest);
}
