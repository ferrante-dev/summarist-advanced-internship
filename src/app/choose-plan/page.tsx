"use client";

import { useState } from "react";

import Link from "next/link";

import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiBookOpen,
  FiHeadphones,
  FiBookmark,
} from "react-icons/fi";

import Brand from "@/components/Brand";
import { useApp } from "@/components/AppProvider";

import { MONTHLY_PRICE_ID, YEARLY_PRICE_ID } from "@/lib/firebase";

import { startCheckout } from "@/lib/payments";

const FAQ = [
  {
    question: "What is included in Premium?",
    answer:
      "Both paid plans unlock the premium book summaries in audio and text format.",
  },
  {
    question: "How does the free trial work?",
    answer:
      "The annual plan includes a seven-day trial. Afterward, you are charged the annual amount unless you cancel before the trial ends.",
  },
  {
    question: "Can I cancel my subscription?",
    answer:
      "Yes. Cancel through the configured Stripe customer portal or contact the account administrator.",
  },
  {
    question: "Which plan should I choose?",
    answer:
      "Monthly provides flexibility. Annual offers savings over a full year and includes a seven-day trial.",
  },
];

export default function ChoosePlanPage() {
  const { profile, plan, loading, planLoading, planError, openAuth, demo } =
    useApp();

  const [yearly, setYearly] = useState(true);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  const configured =
    !demo && Boolean(yearly ? YEARLY_PRICE_ID : MONTHLY_PRICE_ID);

  async function handleCheckout() {
    setMessage("");

    if (loading || planLoading) return;

    if (!profile) {
      openAuth("login", "/choose-plan");
      return;
    }

    if (profile.guest) {
      setMessage(
        "Create an email account before subscribing. Guest access is for exploring.",
      );

      return;
    }

    if (planError) {
      setMessage(planError);
      return;
    }

    if (plan !== "basic") {
      setMessage("You already have an active subscription.");

      return;
    }

    if (!configured) {
      setMessage("Stripe checkout has not been configured yet.");

      return;
    }

    setPending(true);

    try {
      const url = await startCheckout(profile.uid, yearly);

      window.location.assign(url);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to start checkout.",
      );

      setPending(false);
    }
  }

  return (
    <div className="plan-page">
      <nav className="nav">
        <div className="nav__wrapper">
          <Brand />

          <Link href="/for-you" className="back-link">
            <FiArrowLeft />
            Back to books
          </Link>
        </div>
      </nav>

      <section className="plan-hero">
        <div className="row">
          <span className="eyebrow">Summarist Premium</span>

          <h1>Invest in your curiosity.</h1>

          <p>Unlock every summary and learn wherever life takes you.</p>

          <div className="plan-perks">
            <span>
              <FiBookOpen />
              Unlimited book summaries
            </span>

            <span>
              <FiHeadphones />
              Unlimited listening
            </span>

            <span>
              <FiBookmark />
              Your personal library
            </span>
          </div>
        </div>
      </section>

      <section className="row plan-content">
        <div className="plan-heading">
          <h2>Choose your plan</h2>

          <p className="muted">Make learning a daily habit.</p>
        </div>

        <fieldset className="plan-options">
          <legend className="sr-only">Subscription billing period</legend>

          <label
            className={`plan-option ${yearly ? "plan-option--selected" : ""}`}
          >
            <input
              type="radio"
              name="plan"
              checked={yearly}
              disabled={pending}
              onChange={() => setYearly(true)}
            />

            <div>
              <span className="eyebrow">Premium Plus · Annual</span>

              <h3>
                $79.99
                <small> / year</small>
              </h3>

              <p>7-day free trial, then billed annually.</p>

              <span className="plan-option__badge">
                <FiCheck />
                Save 33% compared to monthly
              </span>
            </div>
          </label>

          <label
            className={`plan-option ${!yearly ? "plan-option--selected" : ""}`}
          >
            <input
              type="radio"
              name="plan"
              checked={!yearly}
              disabled={pending}
              onChange={() => setYearly(false)}
            />

            <div>
              <span className="eyebrow">Premium · Monthly</span>

              <h3>
                $9.99
                <small> / month</small>
              </h3>

              <p>Billed monthly. No trial.</p>
            </div>
          </label>
        </fieldset>

        {!configured && (
          <p className="demo-note">
            Checkout is in preview mode until Firebase and Stripe are
            configured.
          </p>
        )}

        {profile?.guest && (
          <p className="muted">
            Log out of your guest account and create a permanent account to
            subscribe.
          </p>
        )}

        <button
          className="btn plan-cta"
          disabled={pending || loading || planLoading || plan !== "basic"}
          onClick={handleCheckout}
        >
          {pending
            ? "Opening checkout..."
            : plan !== "basic"
              ? "Subscription active"
              : yearly
                ? "Start your 7-day trial"
                : "Continue to checkout"}

          <FiArrowRight />
        </button>

        <p className="muted plan-disclosure">
          {yearly
            ? "After seven days: $79.99 per year. Cancel before the trial ends to avoid the charge."
            : "$9.99 per month until cancelled."}
        </p>

        {message && (
          <p className="form-error" role="alert">
            {message}
          </p>
        )}

        <section className="faq">
          <h2>Frequently asked questions</h2>

          {FAQ.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>

              <p>{answer}</p>
            </details>
          ))}
        </section>
      </section>
    </div>
  );
}
