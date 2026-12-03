"use client";

import type { ReactNode } from "react";
import SiteFooter from "../SiteFooter";
import SiteHeader from "../SiteHeader";
import { ScenarioSignIn } from "../ScenarioSignIn";
import { useLearner } from "../../lib/learner-session";
import ShopBar from "./ShopBar";

/** Westford Foods uses the same Computer Steps username as the bank, so a payment has an account to take the money from. */
export default function ShopGate({ children }: { children: ReactNode }) {
  const username = useLearner();
  if (username === undefined) {
    return (
      <div className="site">
        <SiteHeader />
        <p className="wrap shop-main">Loading…</p>
        <SiteFooter />
      </div>
    );
  }
  if (!username) {
    return (
      <div className="site">
        <SiteHeader />
        <ShopBar current="shop" />
        <main className="wrap shop-main">
          <section className="shop-intro">
            <h1>Sign in to Westford Foods</h1>
            <p>
              Use the same Computer Steps username as Westford Bank. When you pay, that amount is taken from your bank balance. No real money is used.
            </p>
          </section>
          <ScenarioSignIn />
        </main>
        <SiteFooter />
      </div>
    );
  }
  return children;
}
