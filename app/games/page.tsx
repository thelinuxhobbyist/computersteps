import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import { GAMES } from "./catalog";
import "./games.css";

export const metadata: Metadata = {
  title: "Games | ComputerSteps",
  description: "Keyboard, mouse, colour and desktop games. Learn by playing, with no timer.",
};

export default function GamesPage() {
  return (
    <div className="site">
      <SiteHeader />
      <main className="wrap games-page">
        <section className="hero hero--compact" aria-labelledby="games-heading">
          <p className="eyebrow">ComputerSteps Games</p>
          <h1 id="games-heading">Learn by playing</h1>
          <p className="hero-lead">
            Each game repeats the same action, so you learn it by doing it again. Some use the keyboard, some the
            mouse, some the screen. There is no timer.
          </p>
        </section>

        <ul className="games-grid">
          {GAMES.map((game) =>
            game.href ? (
              <li key={game.id}>
                <Link href={game.href} className={`game-card game-card--${game.id}`}>
                  <span className="game-card__mark" aria-hidden="true" />
                  <h2>{game.title}</h2>
                  <p>{game.summary}</p>
                  <span className="game-card__go">Play</span>
                </Link>
              </li>
            ) : (
              <li key={game.id}>
                <article className={`game-card game-card--${game.id} game-card--later`}>
                  <span className="game-card__mark" aria-hidden="true" />
                  <h2>{game.title}</h2>
                  <p>{game.summary}</p>
                  <span className="game-card__later">Later</span>
                </article>
              </li>
            ),
          )}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
