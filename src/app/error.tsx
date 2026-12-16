"use client";

import { useEffect } from "react";
import Link from "next/link";

type ErrorPageProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="error-page">
      <div className="error-page__content">
        <h1>Something went wrong</h1>

        <p>We couldn&apos;t load this page. Please try again.</p>

        <button className="btn" onClick={() => reset()}>
          Try again
        </button>

        <Link href="/" className="error-page__link">
          Return home
        </Link>
      </div>
    </main>
  );
}
