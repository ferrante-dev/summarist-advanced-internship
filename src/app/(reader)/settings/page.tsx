"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useApp } from "@/components/AppProvider";

import Skeleton from "@/components/Skeleton";
import LoginPrompt from "@/components/LoginPrompt";

export default function SettingsPage() {
  const { profile, plan, planLoading, planError, demo } = useApp();

  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);

      setCheckoutSuccess(params.get("checkout") === "success");
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <header className="page-heading">
        <h1>Settings</h1>

        <p className="muted">Manage your reading account.</p>
      </header>

      {planLoading ? (
        <div
          className="settings-card"
          role="status"
          aria-label="Loading settings"
        >
          <Skeleton className="skeleton--heading" />
          <Skeleton className="skeleton--line" />
          <Skeleton className="skeleton--short" />
        </div>
      ) : !profile ? (
        <LoginPrompt
          title="Log in to your account to see your details."
          returnTo="/settings"
        />
      ) : (
        <div className="settings-card">
          {checkoutSuccess && (
            <p className="demo-note" role="status">
              Your subscription status will update once Stripe confirms your
              checkout.
            </p>
          )}

          <section className="settings-card__section">
            <h2>Your Subscription Plan</h2>

            <p className="settings-card__plan">
              {planError ? "Unavailable" : plan}
            </p>

            {planError && <p className="form-error">{planError}</p>}

            {plan === "basic" && !planError && (
              <Link href="/choose-plan" className="btn btn--small">
                Upgrade to Premium
              </Link>
            )}
          </section>

          <section className="settings-card__section">
            <h2>Email</h2>

            <p>{profile.email || "Guest account — no email address"}</p>
          </section>

          {demo && (
            <p className="demo-note">You are using the local guest preview.</p>
          )}
        </div>
      )}
    </>
  );
}
