"use client";

import { useEffect, useState } from "react";

import { getBook } from "./books";
import type { Book } from "./types";

export function useBook(id: string) {
  const [result, setResult] = useState<{
    id: string;
    book?: Book;
    error?: string;
  } | null>(null);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getBook(id, controller.signal)
      .then((book) => {
        if (!controller.signal.aborted) {
          setResult({ id, book });
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setResult({
            id,
            error: error.message,
          });
        }
      });

    return () => controller.abort();
  }, [id, attempt]);

  const current = result?.id === id ? result : null;

  function retry() {
    setResult(null);
    setAttempt((previous) => previous + 1);
  }

  return {
    book: current?.book,
    error: current?.error,
    loading: !current,
    retry,
  };
}
