"use client";

import { FiLock } from "react-icons/fi";
import { useApp } from "./AppProvider";

export default function LoginPrompt({
  title = "Log in to your account",
  text = "Log in to access your personal reading space.",
  returnTo = "/for-you",
}: {
  title?: string;
  text?: string;
  returnTo?: string;
}) {
  const { openAuth } = useApp();

  return (
    <div className="login-prompt">
      <div className="login-prompt__icon">
        <FiLock />
      </div>

      <h2>{title}</h2>

      <p className="muted">{text}</p>

      <button
        className="btn btn--small"
        onClick={() => openAuth("login", returnTo)}
      >
        Login
      </button>
    </div>
  );
}
