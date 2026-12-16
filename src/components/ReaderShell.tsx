"use client";

import { useState, type ReactNode } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  FiCompass,
  FiBookmark,
  FiEdit3,
  FiSearch,
  FiSettings,
  FiHelpCircle,
  FiLogIn,
  FiLogOut,
  FiMenu,
  FiX,
} from "react-icons/fi";

import Brand from "./Brand";
import SearchBar from "./SearchBar";
import { useApp } from "./AppProvider";

const primaryLinks = [
  {
    label: "For you",
    icon: FiCompass,
    href: "/for-you",
  },
  {
    label: "My Library",
    icon: FiBookmark,
    href: "/library",
  },
  {
    label: "Highlights",
    icon: FiEdit3,
    href: "",
  },
  {
    label: "Search",
    icon: FiSearch,
    href: "",
  },
];

const secondaryLinks = [
  {
    label: "Settings",
    icon: FiSettings,
    href: "/settings",
  },
  {
    label: "Help & Support",
    icon: FiHelpCircle,
    href: "",
  },
];

export default function ReaderShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const { profile, loading, openAuth, logOut } = useApp();

  const [drawerPath, setDrawerPath] = useState<string | null>(null);

  const [error, setError] = useState("");

  const drawerOpen = drawerPath === pathname;

  function renderLink({
    label,
    icon: Icon,
    href,
  }: (typeof primaryLinks)[number]) {
    if (!href) {
      return (
        <span
          key={label}
          className="sidebar__link sidebar__link--disabled"
          aria-disabled="true"
        >
          <Icon />
          {label}
        </span>
      );
    }

    return (
      <Link
        key={label}
        href={href}
        aria-current={pathname === href ? "page" : undefined}
        className={`sidebar__link ${
          pathname === href ? "sidebar__link--active" : ""
        }`}
        onClick={() => setDrawerPath(null)}
      >
        <Icon />
        {label}
      </Link>
    );
  }

  async function handleAuth() {
    setDrawerPath(null);
    setError("");

    try {
      if (profile) {
        await logOut();
      } else {
        openAuth();
      }
    } catch {
      setError("Unable to log out. Please try again.");
    }
  }

  return (
    <div className="reader">
      {drawerOpen && (
        <button
          className="sidebar__overlay"
          aria-label="Close navigation"
          onClick={() => setDrawerPath(null)}
        />
      )}

      <aside className={`sidebar ${drawerOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar__brand">
          <Brand />

          <button
            className="icon-button sidebar__close"
            aria-label="Close menu"
            onClick={() => setDrawerPath(null)}
          >
            <FiX />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Reader navigation">
          <div className="sidebar__group">{primaryLinks.map(renderLink)}</div>

          <div className="sidebar__group sidebar__group--bottom">
            {secondaryLinks.map(renderLink)}

            <button
              className="sidebar__link"
              disabled={loading}
              onClick={handleAuth}
            >
              {profile ? <FiLogOut /> : <FiLogIn />}

              {profile ? "Logout" : "Login"}
            </button>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </nav>

        <div className="sidebar__footer">
          <p>
            {profile?.guest
              ? "Guest reader"
              : profile?.email || "Your reading space"}
          </p>
        </div>
      </aside>

      <div className="reader__main">
        <header className="reader__header">
          <button
            className="icon-button reader__menu"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerPath(pathname)}
          >
            <FiMenu />
          </button>

          <SearchBar />
        </header>

        <main
          className={`reader__content ${
            pathname.startsWith("/player/") ? "reader__content--player" : ""
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
