"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AiFillFileText, AiFillBulb, AiFillAudio } from "react-icons/ai";
import { BsStarFill, BsStarHalf } from "react-icons/bs";
import { BiCrown } from "react-icons/bi";
import { RiLeafLine } from "react-icons/ri";

import { useApp } from "@/components/AppProvider";

import "./home.css";

const features = [
  {
    icon: AiFillFileText,
    title: "Read or listen",
    description: "Save time by getting the core ideas from the best books.",
  },
  {
    icon: AiFillBulb,
    title: "Find your next read",
    description: "Explore book lists and personalized recommendations.",
  },
  {
    icon: AiFillAudio,
    title: "Briefcasts",
    description: "Gain valuable insights from briefcasts",
  },
];

const firstHeadings = [
  "Enhance your knowledge",
  "Achieve greater success",
  "Improve your health",
  "Develop better parenting skills",
  "Increase happiness",
  "Be the best version of yourself!",
];

const secondHeadings = [
  "Expand your learning",
  "Accomplish your goals",
  "Strengthen your vitality",
  "Become a better caregiver",
  "Improve your mood",
  "Maximize your abilities",
];

const firstStatistics = [
  {
    number: "93%",
    description: (
      <>
        of Summarist members <b>significantly increase</b> reading frequency.
      </>
    ),
  },
  {
    number: "96%",
    description: (
      <>
        of Summarist members <b>establish better</b> habits.
      </>
    ),
  },
  {
    number: "90%",
    description: (
      <>
        have made <b>significant positive</b> change to their lives.
      </>
    ),
  },
];

const secondStatistics = [
  {
    number: "91%",
    description: (
      <>
        of Summarist members <b>report feeling more productive</b> after
        incorporating the service into their daily routine.
      </>
    ),
  },
  {
    number: "94%",
    description: (
      <>
        of Summarist members have <b>noticed an improvement</b> in their overall
        comprehension and retention of information.
      </>
    ),
  },
  {
    number: "88%",
    description: (
      <>
        of Summarist members <b>feel more informed</b> about current events and
        industry trends since using the platform.
      </>
    ),
  },
];

const reviews = [
  {
    name: "Hanna M.",
    body: (
      <>
        This app has been a <b>game-changer</b> for me! It&apos;s saved me so
        much time and effort in reading and comprehending books. Highly
        recommend it to all book lovers.
      </>
    ),
  },
  {
    name: "David B.",
    body: (
      <>
        I love this app! It provides <b>concise and accurate summaries</b> of
        books in a way that is easy to understand. It&apos;s also very
        user-friendly and intuitive.
      </>
    ),
  },
  {
    name: "Nathan S.",
    body: (
      <>
        This app is a great way to get the main takeaways from a book without
        having to read the entire thing.{" "}
        <b>The summaries are well-written and informative.</b> Definitely worth
        downloading.
      </>
    ),
  },
  {
    name: "Ryan R.",
    body: (
      <>
        If you&apos;re a busy person who{" "}
        <b>loves reading but doesn&apos;t have the time</b> to read every book
        in full, this app is for you! The summaries are thorough and provide a
        great overview of the book&apos;s content.
      </>
    ),
  },
];

const footerGroups = [
  {
    title: "Actions",
    links: ["Summarist Magazine", "Cancel Subscription", "Help", "Contact us"],
  },
  {
    title: "Useful Links",
    links: [
      "Pricing",
      "Summarist Business",
      "Gift Cards",
      "Authors & Publishers",
    ],
  },
  {
    title: "Company",
    links: ["About", "Careers", "Partners", "Code of Conduct"],
  },
  {
    title: "Other",
    links: ["Sitemap", "Legal Notice", "Terms of Service", "Privacy Policies"],
  },
];

function Stars({ half = false }: { half?: boolean }) {
  return (
    <>
      {Array.from({ length: half ? 4 : 5 }, (_, index) => (
        <BsStarFill key={index} aria-hidden="true" />
      ))}

      {half && <BsStarHalf aria-hidden="true" />}
    </>
  );
}

function Statistics({
  headings,
  data,
  active,
  reverse = false,
}: {
  headings: string[];
  data: { number: string; description: ReactNode }[];
  active: number;
  reverse?: boolean;
}) {
  return (
    <div
      className={`statistics__wrapper${
        reverse ? " statistics__wrapper--reverse" : ""
      }`}
    >
      <div className="statistics__content--header">
        {headings.map((heading, index) => (
          <div
            key={heading}
            className={`statistics__heading${
              index === active ? " statistics__heading--active" : ""
            }`}
          >
            {heading}
          </div>
        ))}
      </div>

      <div className="statistics__content--details">
        {data.map(({ number, description }) => (
          <div className="statistics__data" key={number}>
            <span className="statistics__data--number">{number}</span>

            <p className="statistics__data--title">{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const { profile, openAuth } = useApp();

  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActive((value) => (value + 1) % firstHeadings.length);
    }, 2500);

    return () => window.clearInterval(timer);
  }, []);

  function handleLogin() {
    if (profile) {
      router.push("/for-you");
    } else {
      openAuth("login", "/for-you");
    }
  }

  const loginLabel = profile ? "Explore books" : "Login";

  const cta = (
    <button
      type="button"
      className="btn home__cta--btn"
      onClick={() => openAuth("login", "/for-you")}
    >
      Login
    </button>
  );
  return (
    <div className="home">
      <nav className="nav" aria-label="Main navigation">
        <div className="nav__wrapper">
          <Link href="/" aria-label="Summarist homepage">
            <Image
              className="nav__img"
              src="/images/logo.png"
              alt="Summarist"
              width={200}
              height={46}
              priority
            />
          </Link>

          <ul className="nav__list--wrapper">
            <li>
              <button
                type="button"
                className="nav__list nav__list--login"
                onClick={handleLogin}
              >
                {loginLabel}
              </button>
            </li>

            {["About", "Contact", "Help"].map((label) => (
              <li key={label} className="nav__list nav__list--mobile">
                {label}
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <main>
        <section id="landing">
          <div className="container">
            <div className="row">
              <div className="landing__wrapper">
                <div className="landing__content">
                  <h1 className="landing__content__title">
                    Gain more knowledge <br className="remove--tablet" />
                    in less time
                  </h1>

                  <p className="landing__content__subtitle">
                    Great summaries for busy people,{" "}
                    <br className="remove--tablet" />
                    individuals who barely have time to read,{" "}
                    <br className="remove--tablet" />
                    and even people who don&apos;t like to read.
                  </p>

                  {cta}
                </div>

                <figure className="landing__image--mask">
                  <Image
                    src="/images/landing.png"
                    alt="A reader discovering new ideas"
                    width={400}
                    height={380}
                    priority
                  />
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section id="features">
          <div className="container">
            <div className="row">
              <h2 className="section__title">
                Understand books in few minutes
              </h2>

              <div className="features__wrapper">
                {features.map(({ icon: Icon, title, description }) => (
                  <article className="features" key={title}>
                    <div className="features__icon">
                      <Icon aria-hidden="true" />
                    </div>

                    <h3 className="features__title">{title}</h3>

                    <p className="features__sub--title">{description}</p>
                  </article>
                ))}
              </div>

              <Statistics
                headings={firstHeadings}
                data={firstStatistics}
                active={active}
              />

              <Statistics
                headings={secondHeadings}
                data={secondStatistics}
                active={active}
                reverse
              />
            </div>
          </div>
        </section>

        <section id="reviews">
          <div className="container">
            <div className="row">
              <h2 className="section__title">What our members say</h2>

              <div className="reviews__wrapper">
                {reviews.map(({ name, body }) => (
                  <article className="review" key={name}>
                    <div className="review__header">
                      <span>{name}</span>

                      <span
                        className="review__stars"
                        aria-label="5 out of 5 stars"
                      >
                        <Stars />
                      </span>
                    </div>

                    <p className="review__body">{body}</p>
                  </article>
                ))}
              </div>

              <div className="reviews__btn--wrapper">{cta}</div>
            </div>
          </div>
        </section>

        <section id="numbers">
          <div className="container">
            <div className="row">
              <h2 className="section__title">
                Start growing with Summarist now
              </h2>

              <div className="numbers__wrapper">
                <article className="numbers">
                  <div className="numbers__icon">
                    <BiCrown aria-hidden="true" />
                  </div>

                  <strong className="numbers__title">3 Million</strong>

                  <p className="numbers__sub--title">
                    Downloads on all platforms
                  </p>
                </article>

                <article className="numbers">
                  <div className="numbers__icon numbers__star--icon">
                    <Stars half />
                  </div>

                  <strong className="numbers__title">4.5 Stars</strong>

                  <p className="numbers__sub--title">
                    Average ratings on iOS and Google Play
                  </p>
                </article>

                <article className="numbers">
                  <div className="numbers__icon">
                    <RiLeafLine aria-hidden="true" />
                  </div>

                  <strong className="numbers__title">97%</strong>

                  <p className="numbers__sub--title">
                    Of Summarist members create a better reading habit
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="footer">
        <div className="container">
          <div className="row">
            <div className="footer__top--wrapper">
              {footerGroups.map(({ title, links }) => (
                <section className="footer__block" key={title}>
                  <h3 className="footer__link--title">{title}</h3>

                  <ul>
                    {links.map((label) => (
                      <li className="footer__link--wrapper" key={label}>
                        {label === "Pricing" ? (
                          <Link
                            className="footer__link footer__link--active"
                            href="/choose-plan"
                          >
                            {label}
                          </Link>
                        ) : (
                          <span className="footer__link">{label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <p className="footer__copyright">
              Copyright &copy; 2023 Summarist.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
