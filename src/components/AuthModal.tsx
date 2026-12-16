"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { FiX, FiUser, FiArrowLeft } from "react-icons/fi";

import { FcGoogle } from "react-icons/fc";

import { useApp } from "./AppProvider";

type Mode = "login" | "register" | "reset";

function getErrorMessage(error: unknown) {
  const code = (error as { code?: string })?.code;

  const messages: Record<string, string> = {
    "auth/invalid-email": "Invalid email address.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/user-not-found": "Incorrect email or password.",
    "auth/email-already-in-use": "This email is already registered.",
    "auth/weak-password": "Password must contain at least six characters.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/operation-not-allowed": "This authentication method is not enabled.",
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
    resetPassword,
    demo,
    configError,
  } = useApp();

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  async function handleAction(action: () => Promise<void>) {
    setPending(true);
    setError("");
    setNotice("");

    try {
      await action();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void handleAction(async () => {
      if (mode === "reset") {
        await resetPassword(email.trim());

        setNotice("If an account exists, a reset email will be sent.");
      } else if (mode === "register") {
        await register(email.trim(), password);
      } else {
        await logIn(email.trim(), password);
      }
    });
  }

  const heading =
    mode === "register"
      ? "Sign up to Summarist"
      : mode === "reset"
        ? "Reset your password"
        : "Log in to Summarist";

  return (
    <dialog
      ref={dialogRef}
      className="auth-modal"
      aria-labelledby="auth-heading"
      onCancel={(event) => {
        event.preventDefault();

        if (!pending) closeAuth();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) {
          closeAuth();
        }
      }}
    >
      <div className="auth-modal__content">
        <button
          className="icon-button auth-modal__close"
          aria-label="Close authentication"
          onClick={closeAuth}
          disabled={pending}
        >
          <FiX />
        </button>

        <h2 id="auth-heading">{heading}</h2>

        {configError ? (
          <p className="form-error">Firebase configuration is incomplete.</p>
        ) : (
          demo && (
            <p className="demo-note">
              Guest preview is available. Connect Firebase to use real accounts.
            </p>
          )
        )}

        {mode === "login" && (
          <button
            className="btn btn--guest"
            disabled={pending || configError}
            onClick={() => void handleAction(guestLogin)}
          >
            <FiUser />
            Login as a Guest
          </button>
        )}

        {mode !== "reset" && (
          <>
            <button
              className="btn btn--outline"
              disabled={pending || demo}
              onClick={() => void handleAction(googleLogin)}
            >
              <FcGoogle />
              Continue with Google
            </button>

            <div className="auth-modal__divider">
              <span>or</span>
            </div>
          </>
        )}

        <form className="auth-modal__form" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              value={email}
              autoComplete="email"
              required
              disabled={demo || pending}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          {mode !== "reset" && (
            <label>
              Password
              <input
                type="password"
                value={password}
                required
                minLength={mode === "register" ? 6 : undefined}
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                disabled={demo || pending}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
          )}

          <button type="submit" className="btn" disabled={pending || demo}>
            {pending
              ? "Please wait..."
              : mode === "register"
                ? "Sign up"
                : mode === "reset"
                  ? "Send reset link"
                  : "Login"}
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
              Forgot your password?
            </button>

            <div className="auth-modal__switch">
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
