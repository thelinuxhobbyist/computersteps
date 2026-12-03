import type { Metadata } from "next";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import DailyLifeApp from "./DailyLifeApp";

export const metadata: Metadata = {
  title: "Daily Life | Computer Steps",
  description:
    "Practise realistic everyday online tasks across Westford’s practice websites with automatic event-based progress tracking.",
};

export default function DailyLifePage() {
  return (
    <>
      <SiteHeader current="daily-life" />
      <main id="main">
        <DailyLifeApp />
      </main>
      <SiteFooter />
    </>
  );
}
