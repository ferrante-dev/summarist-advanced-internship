"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

import { getBooks } from "@/lib/books";

import type { Book, CatalogStatus } from "@/lib/types";

import BookCard, { Cover, Duration } from "@/components/BookCard";

import Skeleton, { BookSkeleton } from "@/components/Skeleton";

import ErrorState from "@/components/ErrorState";

function CatalogSection({
  status,
  heading,
  description,
}: {
  status: CatalogStatus;
  heading: string;
  description?: string;
}) {
  const [books, setBooks] = useState<Book[] | null>(null);

  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getBooks(status, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setBooks(data);
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      });

    return () => controller.abort();
  }, [status, attempt]);

  function retry() {
    setError("");
    setBooks(null);
    setAttempt((previous) => previous + 1);
  }

  return (
    <section className="catalog-section">
      <div className="catalog-section__header">
        <h2>{heading}</h2>

        {description && <p className="muted">{description}</p>}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : !books ? (
        status === "selected" ? (
          <div
            className="featured-book"
            role="status"
            aria-label="Loading selected book"
          >
            <Skeleton className="skeleton--detail-cover" />

            <div>
              <Skeleton className="skeleton--heading" />
              <Skeleton className="skeleton--line" />
              <Skeleton className="skeleton--short" />
            </div>
          </div>
        ) : (
          <div className="book-grid" role="status" aria-label="Loading books">
            {Array.from({ length: 4 }, (_, index) => (
              <BookSkeleton key={index} />
            ))}
          </div>
        )
      ) : books.length === 0 ? (
        <p className="muted">No books are available.</p>
      ) : status === "selected" ? (
        <Link
          href={`/book/${encodeURIComponent(books[0].id)}`}
          className="featured-book"
        >
          <div className="featured-book__cover">
            <Cover book={books[0]} />
          </div>

          <div className="featured-book__content">
            <span className="eyebrow">
              Selected book
              {books[0].subscriptionRequired ? " · Premium" : ""}
            </span>

            <h3>{books[0].title}</h3>

            <p className="featured-book__author">{books[0].author}</p>

            <p>{books[0].subTitle}</p>

            <div className="featured-book__action">
              <Duration url={books[0].audioLink} />

              <span>
                Discover book
                <FiArrowRight />
              </span>
            </div>
          </div>
        </Link>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function ForYouPage() {
  return (
    <>
      <header className="page-heading">
        <h1>For you</h1>

        <p className="muted">Discover your next great read.</p>
      </header>

      <CatalogSection status="selected" heading="Selected just for you" />

      <CatalogSection
        status="recommended"
        heading="Recommended for you"
        description="Handpicked titles worth exploring."
      />

      <CatalogSection
        status="suggested"
        heading="Suggested books"
        description="More titles for your reading list."
      />
    </>
  );
}
