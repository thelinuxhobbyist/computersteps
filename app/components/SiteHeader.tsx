"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import { GAMES_NAME, GAMES_PATH } from "../games/catalog";

type SiteHeaderProps = {
  homeHref?: string;
  current?: "home" | "courses" | "scenarios" | "daily-life" | "games";
};

export default function SiteHeader({ homeHref = "/", current }: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuId = useId();

  const closeMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    document.body.classList.toggle("nav-open", mobileMenuOpen);
    return () => document.body.classList.remove("nav-open");
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href={homeHref} className="logo" aria-label="ComputerSteps home" onClick={closeMenu}>
            <img
              className="logo-image"
              src="/logos/computersteps-logo-light.svg"
              alt="ComputerSteps"
              width="304"
              height="84"
            />
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            <Link href="/" aria-current={current === "home" ? "page" : undefined}>
              Home
            </Link>
            <Link href="/courses/" aria-current={current === "courses" ? "page" : undefined}>
              Courses
            </Link>
            <Link href="/scenarios/" aria-current={current === "scenarios" ? "page" : undefined}>
              Scenarios
            </Link>
            <Link href="/scenarios/daily-life/" aria-current={current === "daily-life" ? "page" : undefined}>
              Daily Life
            </Link>
            <Link href={GAMES_PATH} aria-current={current === "games" ? "page" : undefined}>
              {GAMES_NAME}
            </Link>
          </nav>

          <button
            type="button"
            className="nav-toggle"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls={menuId}
            onClick={() => setMobileMenuOpen((value) => !value)}
          >
            <FontAwesomeIcon icon={mobileMenuOpen ? faXmark : faBars} />
          </button>
        </div>
      </header>

      <div className={`mobile-nav ${mobileMenuOpen ? "open" : ""}`} aria-hidden={!mobileMenuOpen}>
        <button
          type="button"
          className="mobile-nav__backdrop"
          aria-label="Close navigation menu"
          tabIndex={mobileMenuOpen ? 0 : -1}
          onClick={closeMenu}
        />
        <nav id={menuId} className="mobile-nav__panel" aria-label="Main navigation">
          <div className="mobile-nav__header">
            <img
              className="mobile-nav__logo"
              src="/logos/computersteps-logo-light.svg"
              alt="ComputerSteps"
              width="304"
              height="84"
            />
            <button
              type="button"
              className="mobile-nav__close"
              aria-label="Close navigation menu"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={closeMenu}
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
          <Link href="/" onClick={closeMenu} aria-current={current === "home" ? "page" : undefined}>
            Home
          </Link>
          <Link href="/courses/" onClick={closeMenu} aria-current={current === "courses" ? "page" : undefined}>
            Courses
          </Link>
          <Link href="/scenarios/" onClick={closeMenu} aria-current={current === "scenarios" ? "page" : undefined}>
            Scenarios
          </Link>
          <Link
            href="/scenarios/daily-life/"
            onClick={closeMenu}
            aria-current={current === "daily-life" ? "page" : undefined}
          >
            Daily Life
          </Link>
          <Link href={GAMES_PATH} onClick={closeMenu} aria-current={current === "games" ? "page" : undefined}>
            {GAMES_NAME}
          </Link>
        </nav>
      </div>
    </>
  );
}
