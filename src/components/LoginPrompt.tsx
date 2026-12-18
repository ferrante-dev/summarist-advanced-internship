"use client";

import Image from "next/image";
import { FiLock, FiUser } from "react-icons/fi";
import { useApp } from "./AppProvider";

export default function LoginPrompt({
  title = "Your reading space awaits",
  text = "Log in to view your account and saved books.",
  returnTo = "/for-you",
}: {
  title?: string;
  text?: string;
  returnTo?: string;
}) {
  const { openAuth } = useApp();

  const showIllustration = returnTo === "/library" || returnTo === "/settings";

  return (
    <div
      className={`login-prompt${
        showIllustration ? " login-prompt--illustrated" : ""
      }`}
    >
      {showIllustration ? (
        <Image
          className="login-prompt__image"
          src="/images/login.png"
          alt=""
          width={360}
          height={248}
        />
      ) : (
        <div className="login-prompt__icon" aria-hidden="true">
          <FiLock />

          <span>
            <FiUser />
          </span>
        </div>
      )}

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
