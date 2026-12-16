"use client";

import Link from "next/link";

import { useEffect, useRef, useState } from "react";

import { FiClock, FiStar, FiBookOpen } from "react-icons/fi";

import { formatDuration, mediaUrl } from "@/lib/books";

import type { Book, LibraryEntry } from "@/lib/types";

const durationCache = new Map<string, number>();

function useDuration(url: string) {
  const ref = useRef<HTMLSpanElement>(null);

  const [duration, setDuration] = useState<number | undefined>(() =>
    durationCache.get(url),
  );

  useEffect(() => {
    if (!url || durationCache.has(url)) {
      return;
    }

    if (!ref.current) return;

    let audio: HTMLAudioElement | undefined;
    let observer: IntersectionObserver | undefined;

    function loadDuration() {
      if (audio) return;

      audio = new Audio();
      audio.preload = "metadata";

      audio.onloadedmetadata = () => {
        if (audio && Number.isFinite(audio.duration)) {
          durationCache.set(url, audio.duration);

          setDuration(audio.duration);
        }
      };

      audio.src = mediaUrl(url);
    }

    if (typeof IntersectionObserver === "undefined") {
      loadDuration();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            loadDuration();
          }
        },
        { rootMargin: "150px" },
      );

      observer.observe(ref.current);
    }

    return () => {
      observer?.disconnect();

      if (audio) {
        audio.onloadedmetadata = null;
        audio.removeAttribute("src");
        audio.load();
      }
    };
  }, [url]);

  return { ref, duration };
}

export function Duration({ url }: { url: string }) {
  const { ref, duration } = useDuration(url);

  return (
    <span ref={ref} className="metadata-item">
      <FiClock />

      {duration === undefined ? "--:--" : formatDuration(duration)}
    </span>
  );
}

export function Cover({ book }: { book: Pick<Book, "imageLink" | "title"> }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="book-cover">
      {book.imageLink && !failed ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mediaUrl(book.imageLink)}
            alt={`${book.title} cover`}
            loading="lazy"
            className={loaded ? "" : "book-cover__image--loading"}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />

          {!loaded && <span className="skeleton book-cover__skeleton" />}
        </>
      ) : (
        <div className="book-cover__fallback">
          <FiBookOpen />
          {book.title}
        </div>
      )}
    </div>
  );
}

export default function BookCard({ book }: { book: Book | LibraryEntry }) {
  return (
    <Link href={`/book/${encodeURIComponent(book.id)}`} className="book-card">
      <div className="book-card__visual">
        {book.subscriptionRequired && (
          <span className="premium-pill">Premium</span>
        )}

        <Cover book={book} />
      </div>

      <h3 className="book-card__title">{book.title}</h3>

      <p className="book-card__author">{book.author}</p>

      <p className="book-card__subtitle">{book.subTitle}</p>

      {"audioLink" in book && (
        <div className="book-card__meta">
          <Duration url={book.audioLink} />

          <span className="metadata-item">
            <FiStar />
            {book.averageRating?.toFixed(1) ?? "--"}
          </span>
        </div>
      )}
    </Link>
  );
}
