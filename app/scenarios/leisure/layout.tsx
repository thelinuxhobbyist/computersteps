import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ScenarioGate } from "../../components/ScenarioSignIn";
import "../practice-shell.css";
import "./leisure.css";

export const metadata: Metadata = {
  title: {
    default: "Westford Leisure | Practice activity booking",
    template: "%s | Westford Leisure",
  },
  description: "A fictional community leisure centre website for practising booking swimming lessons, fitness classes and courts online.",
};

export default function LeisureLayout({ children }: { children: ReactNode }) {
  return (
    <div className="ps wl">
      <div className="ps-note" role="note">
        <div className="ps-wrap">
          <p>
            <strong>Practice website.</strong> Westford Leisure is a fictional leisure centre. Bookings use pretend money from Westford Bank.
          </p>
          <span>
            <Link href="/scenarios/daily-life/">Daily Life</Link>
            {" · "}
            <Link href="/scenarios/">← Back to Computer Steps</Link>
          </span>
        </div>
      </div>

      <header className="wl-header">
        <div className="ps-wrap wl-header__inner">
          <Link href="/scenarios/leisure/" className="wl-brand">
            <span className="wl-brand__badge" aria-hidden="true">WL</span>
            <span>Westford Leisure Centre</span>
          </Link>
          <nav className="wl-nav" aria-label="Westford Leisure navigation">
            <a href="#activities">Timetable</a>
            <a href="#my-bookings">My bookings</a>
            <Link href="/scenarios/practice-bank/">Westford Bank</Link>
            <Link href="/scenarios/mail/">Westford Mail</Link>
          </nav>
        </div>
      </header>

      <main className="wl-main">
        <ScenarioGate>{children}</ScenarioGate>
      </main>

      <footer className="ps-footer">
        <div className="ps-wrap">
          <p>Westford Leisure Centre is fictional. Bookings and cancellations are saved on your Computer Steps account.</p>
        </div>
      </footer>
    </div>
  );
}
