"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { FiArrowLeft, FiLock } from "react-icons/fi";

import { useApp } from "@/components/AppProvider";
import { useBook } from "@/lib/use-book";

import AudioPlayer from "@/components/AudioPlayer";
import LoginPrompt from "@/components/LoginPrompt";
import ErrorState from "@/components/ErrorState";

import { DetailSkeleton } from "@/components/Skeleton";

export default function PlayerPage() {
  const { id } = useParams<{ id: string }>();

  const { book, loading, error, retry } = useBook(id);

  const { profile, plan, planLoading, planError } = useApp();

  if (loading || planLoading) {
    return <DetailSkeleton />;
  }

  if (error || !book) {
    return <ErrorState message={error || "Book not found."} onRetry={retry} />;
  }

  if (!profile) {
    return (
      <LoginPrompt
        title="Log in to read or listen"
        returnTo={`/book/${encodeURIComponent(id)}`}
      />
    );
  }

  if (book.subscriptionRequired && plan === "basic") {
    return (
      <div className="login-prompt">
        <div className="login-prompt__icon">
          <FiLock />
        </div>

        <h2>{book.title} is a premium summary</h2>

        <p className="muted">
          {planError || "Choose a plan to unlock this summary."}
        </p>

        {!planError && (
          <Link href="/choose-plan" className="btn btn--small">
            View plans
          </Link>
        )}

        <Link href={`/book/${encodeURIComponent(id)}`} className="text-button">
          Back to book
        </Link>
      </div>
    );
  }

  return (
    <>
      <article className="summary">
        <Link href={`/book/${encodeURIComponent(id)}`} className="back-link">
          <FiArrowLeft />
          Back to book
        </Link>

        <div className="summary__header">
          <span className="eyebrow">Book summary</span>

          <h1>{book.title}</h1>

          <p className="muted">{book.author}</p>
        </div>

        <div className="summary__body">
          {book.summary || "No summary is available."}
        </div>
      </article>

      <AudioPlayer key={book.id} book={book} />
    </>
  );
}
