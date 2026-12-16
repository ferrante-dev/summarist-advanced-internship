import type { Book, CatalogStatus } from "./types";

async function request<T>(
  query: Record<string, string>,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`/api/books?${new URLSearchParams(query)}`, {
    signal,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);

    throw new Error(data?.error || "Unable to retrieve books.");
  }

  return response.json();
}

export function getBooks(status: CatalogStatus, signal?: AbortSignal) {
  return request<Book[]>({ status }, signal);
}

export function getBook(id: string, signal?: AbortSignal) {
  return request<Book>({ id }, signal);
}

export function searchBooks(search: string, signal?: AbortSignal) {
  return request<Book[]>({ search }, signal);
}

export function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "--:--";
  }

  const time = Math.floor(seconds);

  const minutes = Math.floor(time / 60)
    .toString()
    .padStart(2, "0");

  const remainingSeconds = (time % 60).toString().padStart(2, "0");

  return `${minutes}:${remainingSeconds}`;
}

export function mediaUrl(url: string) {
  if (!url) return "";

  return `/api/media?${new URLSearchParams({ url })}`;
}
