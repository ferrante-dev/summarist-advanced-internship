"use client";

import Link from "next/link";

import {
  FiArrowRight,
  FiBookOpen,
  FiHeadphones,
  FiBookmark,
  FiZap,
  FiCheckCircle,
} from "react-icons/fi";

import Brand from "@/components/Brand";
import { useApp } from "@/components/AppProvider";

const features = [
  {
    icon: FiBookOpen,
    title: "Read or listen",
    description:
      "Discover core ideas from nonfiction books in a format that fits your day.",
  },
  {
    icon: FiZap,
    title: "Find your next read",
    description: "Explore book lists and discover new recommendations.",
  },
  {
    icon: FiBookmark,
    title: "Build your library",
    description: "Save your favorite titles and keep track of finished books.",
  },
];

const topics = [
  "Enhance your knowledge",
  "Achieve greater success",
  "Improve your habits",
  "Develop new skills",
  "Create time for learning",
];

export default function HomePage() {
  const { profile, openAuth } = useApp();

  return (
    <div className="home">
      <nav className="nav">
        <div className="nav__wrapper">
          <Brand />

          <ul className="nav__list--wrapper">
            <li className="nav__list nav__list--mobile">
              <a href="#features">How it works</a>
            </li>

            <li className="nav__list">
              <Link href="/for-you">Explore</Link>
            </li>

            <li>
              {profile ? (
                <Link href="/for-you" className="btn btn--small">
                  My reading space
                </Link>
              ) : (
                <button className="btn btn--small" onClick={() => openAuth()}>
                  Login
                </button>
              )}
            </li>
          </ul>
        </div>
      </nav>

      <section className="landing" id="landing">
        <div className="row landing__wrapper">
          <div className="landing__content">
            <span className="eyebrow">Your daily dose of ideas</span>

            <h1 className="landing__content__title">
              Gain more knowledge.
              <br />
              <em>In less time.</em>
            </h1>

            <p className="landing__content__subtitle">
              Great summaries for busy people. Read or listen to the best ideas
              from nonfiction books at your own pace.
            </p>

            <div className="landing__actions">
              <Link className="btn home__cta--btn" href="/for-you">
                Explore books
                <FiArrowRight />
              </Link>

              {!profile && (
                <button
                  className="text-button"
                  onClick={() => openAuth("register")}
                >
                  Create an account
                </button>
              )}
            </div>
          </div>

          <div className="landing__image--mask">
            <div
              className="hero-art"
              aria-label="Illustration of books and audio summaries"
            >
              <div className="hero-art__book hero-art__book--back">
                <small>EVERYDAY</small>
                <strong>Learning</strong>
                <FiBookOpen />
              </div>

              <div className="hero-art__book hero-art__book--front">
                <small>SUMMARIST</small>
                <strong>Make room for ideas.</strong>
                <FiHeadphones />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="home-section">
        <div className="row">
          <h2 className="section__title">Understand books in a few minutes</h2>

          <div className="features__wrapper">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className="features">
                <div className="features__icon">
                  <Icon />
                </div>

                <h3 className="features__title">{title}</h3>

                <p className="features__sub--title">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section home-section--tinted">
        <div className="row statistics__wrapper">
          <div>
            <span className="eyebrow">A small habit, a big difference</span>

            <h2>Find something that moves you forward.</h2>
          </div>

          <div className="statistics__content--details">
            {topics.map((topic) => (
              <div key={topic} className="statistics__data">
                <FiCheckCircle />
                {topic}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="row home-final">
          <h2>Discover your next great idea.</h2>

          <Link href="/for-you" className="btn home__cta--btn">
            Start exploring
            <FiArrowRight />
          </Link>
        </div>
      </section>

      <footer id="footer">
        <div className="row footer__top--wrapper">
          <Brand />

          <div>
            <Link href="/for-you">Explore</Link>
            <Link href="/choose-plan">Plans</Link>
            <Link href="/settings">Settings</Link>
          </div>

          <small>Summarist · Learning made simple</small>
        </div>
      </footer>
    </div>
  );
}
