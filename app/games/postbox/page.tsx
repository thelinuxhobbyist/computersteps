import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import "../games.css";

export const metadata: Metadata = {
  title: "Road Sweeper | ComputerSteps Games",
  description: "The postbox game is now Road Sweeper. Press Drive on a straight road, then press the character you reach.",
};

export default function PostboxMovedPage() {
  return (
    <div className="site">
      <SiteHeader />
      <main className="wrap games-page">
        <section className="hero hero--compact">
          <p className="eyebrow">ComputerSteps Games</p>
          <h1>This game is now Road Sweeper</h1>
          <p className="hero-lead">
            Press Drive on a straight road. Litter appears ahead, the lorry drives up to it, and you press that
            letter, number or symbol.
          </p>
          <Link href="/games/road-sweeper/" className="btn btn-primary">
            Play Road Sweeper
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
