"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";
import { FiSearch, FiX } from "react-icons/fi";

import { searchBooks } from "@/lib/books";
import type { Book } from "@/lib/types";

import { Cover } from "./BookCard";
import Skeleton from "./Skeleton";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const [result, setResult] = useState<{
    query: string;
    books?: Book[];
    error?: string;
  } | null>(null);

  const searchRef = useRef<HTMLDivElement>(null);

  const term = query.trim();

  const current = result?.query === term ? result : null;

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (!searchRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (!term) return;

    const controller = new AbortController();

    const timer = setTimeout(() => {
      searchBooks(term, controller.signal)
        .then((books) => {
          if (!controller.signal.aborted) {
            setResult({
              query: term,
              books,
            });
          }
        })
        .catch((error: Error) => {
          if (!controller.signal.aborted) {
            setResult({
              query: term,
              error: error.message,
            });
          }
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  return (
    <div
      ref={searchRef}
      className="search"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
        }
      }}
    >
      <div className="search__field">
        <FiSearch />

        <input
          type="text"
          aria-label="Search books by title or author"
          placeholder="Search for books"
          value={query}
          maxLength={100}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
        />

        {query && (
          <button
            className="icon-button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
          >
            <FiX />
          </button>
        )}
      </div>

      {open && term && (
        <div className="search__results">
          {!current ? (
            <div role="status" aria-label="Searching">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="search__result">
                  <Skeleton className="skeleton--thumb" />
                  <Skeleton className="skeleton--line" />
                </div>
              ))}
            </div>
          ) : current.error ? (
            <p className="search__message" role="alert">
              {current.error}
            </p>
          ) : !current.books?.length ? (
            <p className="search__message">No books found.</p>
          ) : (
            current.books.map((book) => (
              <Link
                key={book.id}
                href={`/book/${encodeURIComponent(book.id)}`}
                className="search__result"
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                }}
              >
                <Cover book={book} />

                <div>
                  <strong>{book.title}</strong>
                  <span>{book.author}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
