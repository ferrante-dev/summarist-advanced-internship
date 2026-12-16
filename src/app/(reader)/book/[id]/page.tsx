"use client";

import { useState } from "react";

import { useParams, useRouter } from "next/navigation";

import Link from "next/link";

import {
  FiArrowLeft,
  FiBookOpen,
  FiHeadphones,
  FiBookmark,
  FiCheck,
  FiStar,
  FiZap,
} from "react-icons/fi";

import { useApp } from "@/components/AppProvider";
import { useBook } from "@/lib/use-book";

import { Cover, Duration } from "@/components/BookCard";

import { DetailSkeleton } from "@/components/Skeleton";
import ErrorState from "@/components/ErrorState";

export default function BookPage() {
  const router = useRouter();

  const { id } = useParams<{ id: string }>();

  const { book, loading, error, retry } = useBook(id);

  const {
    profile,
    plan,
    planLoading,
    planError,
    openAuth,
    library,
    libraryLoading,
    saveBook,
  } = useApp();

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error || !book) {
    return <ErrorState message={error || "Book not found."} onRetry={retry} />;
  }

  const currentBook = book;

  const saved = library.some(
    (entry) => entry.id === currentBook.id && entry.saved,
  );

  function handleReadOrListen() {
    if (!profile) {
      openAuth("login", `/book/${encodeURIComponent(id)}`);

      return;
    }

    if (planLoading) return;

    if (currentBook.subscriptionRequired && planError) {
      setMessage(planError);
      return;
    }

    if (currentBook.subscriptionRequired && plan === "basic") {
      router.push("/choose-plan");
      return;
    }

    router.push(`/player/${encodeURIComponent(id)}`);
  }

  async function handleSaveBook() {
    if (!profile) {
      openAuth("login", `/book/${encodeURIComponent(id)}`);

      return;
    }

    setSaving(true);
    setMessage("");

    try {
      await saveBook(currentBook, !saved);
    } catch {
      setMessage("Unable to update your library.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Link href="/for-you" className="back-link">
        <FiArrowLeft />
        Back to discovery
      </Link>

      <div className="detail-layout">
        <div className="detail__info">
          {book.subscriptionRequired && (
            <span className="premium-pill premium-pill--inline">Premium</span>
          )}

          <h1>{book.title}</h1>

          <p className="detail__author">{book.author}</p>

          <p className="detail__subtitle">{book.subTitle}</p>

          <div className="detail__meta">
            <span className="metadata-item">
              <FiStar />
              {book.averageRating?.toFixed(1)} ({book.totalRating} ratings)
            </span>

            <Duration url={book.audioLink} />

            <span className="metadata-item">
              <FiHeadphones />
              {book.type}
            </span>

            <span className="metadata-item">
              <FiZap />
              {book.keyIdeas} key ideas
            </span>
          </div>

          <div className="detail__actions">
            <button
              className="btn"
              disabled={planLoading}
              onClick={handleReadOrListen}
            >
              <FiBookOpen />
              Read
            </button>

            <button
              className="btn btn--outline"
              disabled={planLoading}
              onClick={handleReadOrListen}
            >
              <FiHeadphones />
              Listen
            </button>
          </div>

          <button
            className="text-button detail__save"
            disabled={saving || libraryLoading}
            onClick={handleSaveBook}
          >
            {saved ? <FiCheck /> : <FiBookmark />}

            {saved ? "Remove from My Library" : "Add title to My Library"}
          </button>

          {message && (
            <p className="form-error" role="alert">
              {message}
            </p>
          )}
        </div>

        <div className="detail__cover">
          <Cover book={book} />
        </div>

        <div className="detail__description">
          <h2>What is it about?</h2>

          <div className="tags">
            {book.tags?.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <p>{book.bookDescription}</p>

          <h2>About the author</h2>

          <p>{book.authorDescription}</p>
        </div>
      </div>
    </>
  );
}
