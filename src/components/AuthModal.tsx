"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FiX, FiUser, FiArrowLeft } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { useApp } from "./AppProvider";

type Mode = "login" | "register" | "reset";

function friendlyError(error: unknown) {
  const code = (error as { code?: string })?.code;

  const messages: Record<string, string> = {
    "auth/invalid-email": "Enter a valid email address.",

    "auth/invalid-credential": "Email or password is incorrect.",

    "auth/wrong-password": "Email or password is incorrect.",

    "auth/user-not-found": "Email or password is incorrect.",

    "auth/email-already-in-use": "An account already exists with that email.",

    "auth/weak-password": "Choose a password with at least six characters.",

    "auth/too-many-requests": "Too many attempts. Please wait and try again.",

    "auth/popup-closed-by-user": "Google sign-in was cancelled.",

    "auth/operation-not-allowed":
      "This sign-in method isn't enabled in Firebase.",

    "auth/network-request-failed": "Network error. Please try again.",
  };

  return (
    (code && messages[code]) ||
    (code
      ? "Authentication failed. Please try again."
      : error instanceof Error
        ? error.message
        : "Please try again.")
  );
}

export default function AuthModal({
  mode,
  changeMode,
}: {
  mode: Mode;
  changeMode: (mode: Mode) => void;
}) {
  const {
    closeAuth,
    logIn,
    register,
    guestLogin,
    googleLogin,
    demo,
    configError,
  } = useApp();

  const dialog = useRef<HTMLDialogElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const el = dialog.current;

    el?.showModal();

    return () => {
      el?.close();
    };
  }, []);

  async function act(fn: () => Promise<void>) {
    setPending(true);
    setError("");
    setNotice("");

    try {
      await fn();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void act(async () => {
      if (mode === "reset") {
        setNotice(
          "Password reset emails are disabled in this internship demonstration. No email was sent.",
        );

        return;
      }

      await (mode === "register" ? register : logIn)(email.trim(), password);
    });
  }

  const heading =
    mode === "register"
      ? "Create your account"
      : mode === "reset"
        ? "Reset your password"
        : "Welcome back";

  return (
    <dialog
      className="auth-modal"
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();

        if (!pending) closeAuth();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) {
          closeAuth();
        }
      }}
      aria-labelledby="auth-heading"
    >
      <div className="auth-modal__content">
        <button
          className="icon-button auth-modal__close"
          aria-label="Close authentication"
          disabled={pending}
          onClick={closeAuth}
        >
          <FiX />
        </button>

        <span className="eyebrow">SUMMARIST</span>

        <h2 id="auth-heading">{heading}</h2>

        <p className="muted">
          {mode === "reset"
            ? "Password reset emails are disabled in this demonstration."
            : "Make room for a little more learning."}
        </p>

        {configError ? (
          <p className="form-error">Firebase configuration is incomplete.</p>
        ) : (
          demo && (
            <p className="demo-note">
              Portfolio preview: guest access is available. Connect Firebase to
              use real accounts.
            </p>
          )
        )}

        {mode === "login" && (
          <button
            className="btn btn--guest"
            disabled={pending || configError}
            onClick={() => void act(guestLogin)}
          >
            <FiUser />
            Continue as guest
          </button>
        )}

        {mode !== "reset" && (
          <>
            <button
              className="btn btn--outline"
              disabled={pending || demo}
              onClick={() => void act(googleLogin)}
            >
              <FcGoogle />
              Continue with Google
            </button>

            <div className="auth-modal__divider">
              <span>or use email</span>
            </div>
          </>
        )}

        <form className="auth-modal__form" onSubmit={submit}>
          <label>
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              disabled={demo || pending}
            />
          </label>

          {mode !== "reset" && (
            <label>
              Password
              <input
                required
                type="password"
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                minLength={mode === "register" ? 6 : undefined}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                disabled={demo || pending}
              />
            </label>
          )}

          <button className="btn" type="submit" disabled={pending || demo}>
            {pending
              ? "Please wait…"
              : mode === "register"
                ? "Sign up"
                : mode === "reset"
                  ? "Simulate password reset"
                  : "Log in"}
          </button>
        </form>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {notice && (
          <p className="demo-note" role="status">
            {notice}
          </p>
        )}

        {mode === "login" ? (
          <>
            <button
              className="text-button"
              disabled={pending}
              onClick={() => changeMode("reset")}
            >
              Forgot password?
            </button>

            <div className="auth-modal__switch">
              New here?{" "}
              <button
                className="text-button"
                disabled={pending}
                onClick={() => changeMode("register")}
              >
                Create an account
              </button>
            </div>
          </>
        ) : (
          <button
            className="text-button"
            disabled={pending}
            onClick={() => changeMode("login")}
          >
            <FiArrowLeft />
            Back to login
          </button>
        )}
      </div>
    </dialog>
  );
}
