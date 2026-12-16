"use client";

import Link from "next/link";

import { FiBookmark, FiCheckCircle } from "react-icons/fi";

import { useApp } from "@/components/AppProvider";

import BookCard from "@/components/BookCard";
import LoginPrompt from "@/components/LoginPrompt";

import { BookSkeleton } from "@/components/Skeleton";

export default function LibraryPage() {
  const { profile, library, libraryLoading, libraryError } = useApp();

  const sections = [
    {
      title: "Saved books",
      icon: FiBookmark,
      books: library.filter((book) => book.saved),
      message: "Save a book to see it in your library.",
    },
    {
      title: "Finished books",
      icon: FiCheckCircle,
      books: library.filter((book) => book.finished),
      message: "Finish listening to a book to see it here.",
    },
  ];

  return (
    <>
      <header className="page-heading">
        <h1>My Library</h1>

        <p className="muted">Keep your favorite books close at hand.</p>
      </header>

      {libraryLoading ? (
        <div className="book-grid" role="status" aria-label="Loading library">
          {Array.from({ length: 4 }, (_, index) => (
            <BookSkeleton key={index} />
          ))}
        </div>
      ) : !profile ? (
        <LoginPrompt title="Log in to view your library" returnTo="/library" />
      ) : libraryError ? (
        <p className="notice" role="alert">
          {libraryError}
        </p>
      ) : (
        sections.map(({ title, icon: Icon, books, message }) => (
          <section key={title} className="catalog-section">
            <h2>
              {title} ({books.length})
            </h2>

            {books.length ? (
              <div className="book-grid">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Icon />

                <p>{message}</p>

                <Link href="/for-you" className="text-button">
                  Explore books
                </Link>
              </div>
            )}
          </section>
        ))
      )}
    </>
  );
}
