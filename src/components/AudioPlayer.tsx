"use client";

import { useRef, useState } from "react";

import {
  FiPlay,
  FiPause,
  FiRotateCcw,
  FiRotateCw,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";

import { formatDuration, mediaUrl } from "@/lib/books";

import type { Book } from "@/lib/types";

import { Cover } from "./BookCard";
import { useApp } from "./AppProvider";

export default function AudioPlayer({ book }: { book: Book }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  const { finishBook, library } = useApp();

  const finished =
    complete || library.some((entry) => entry.id === book.id && entry.finished);

  async function togglePlay() {
    const audio = audioRef.current;

    if (!audio) return;

    setError("");

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setError("Unable to play this audio file.");
      }
    } else {
      audio.pause();
    }
  }

  function seek(value: number) {
    const audio = audioRef.current;

    if (!audio || !Number.isFinite(audio.duration)) {
      return;
    }

    audio.currentTime = Math.max(0, Math.min(audio.duration, value));

    setTime(audio.currentTime);
  }

  async function handleFinished() {
    setPlaying(false);

    try {
      await finishBook(book);
      setComplete(true);
    } catch {
      setError("Unable to save your completed book.");
    }
  }

  return (
    <div className="audio-player">
      <audio
        ref={audioRef}
        src={mediaUrl(book.audioLink)}
        preload="metadata"
        onLoadedMetadata={(event) => {
          const value = event.currentTarget.duration;

          setDuration(Number.isFinite(value) ? value : 0);
        }}
        onDurationChange={(event) => {
          const value = event.currentTarget.duration;

          setDuration(Number.isFinite(value) ? value : 0);
        }}
        onTimeUpdate={(event) => {
          setTime(event.currentTarget.currentTime);
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => void handleFinished()}
        onError={() => setError("The audio file is unavailable.")}
      />

      <div className="audio-player__track">
        <Cover book={book} />

        <div>
          <strong>{book.title}</strong>
          <span>{book.author}</span>

          {finished && <small>Finished</small>}
        </div>
      </div>

      <div className="audio-player__controls">
        <button
          className="icon-button audio-player__skip"
          aria-label="Go back 10 seconds"
          disabled={!duration}
          onClick={() => seek(time - 10)}
        >
          <FiRotateCcw />
          <small>10</small>
        </button>

        <button
          className="audio-player__play"
          aria-label={playing ? "Pause audio" : "Play audio"}
          onClick={togglePlay}
        >
          {playing ? <FiPause /> : <FiPlay />}
        </button>

        <button
          className="icon-button audio-player__skip"
          aria-label="Skip forward 10 seconds"
          disabled={!duration}
          onClick={() => seek(time + 10)}
        >
          <FiRotateCw />
          <small>10</small>
        </button>
      </div>

      <div className="audio-player__timeline">
        <span>{formatDuration(time)}</span>

        <input
          type="range"
          aria-label="Audio position"
          min={0}
          max={duration || 1}
          step={0.1}
          disabled={!duration}
          value={Math.min(time, duration)}
          onChange={(event) => seek(Number(event.target.value))}
        />

        <span>{duration ? formatDuration(duration) : "--:--"}</span>

        <button
          className="icon-button"
          aria-label={muted ? "Unmute" : "Mute"}
          onClick={() => {
            if (audioRef.current) {
              audioRef.current.muted = !muted;
              setMuted(!muted);
            }
          }}
        >
          {muted ? <FiVolumeX /> : <FiVolume2 />}
        </button>
      </div>

      {error && (
        <p className="audio-player__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
