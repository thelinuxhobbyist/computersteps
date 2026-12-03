"use client";

import Link from "next/link";
import type { Ref } from "react";
import { GAMES_PATH } from "./catalog";

export default function SetBreak({
  title,
  body,
  primary,
  onPrimary,
  buttonRef,
}: {
  title: string;
  body: string;
  primary: string;
  onPrimary: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <section className="scene-done" aria-live="polite">
      <h1 className="scene-title">{title}</h1>
      <p>{body}</p>
      <div className="scene-actions">
        <button ref={buttonRef} type="button" className="btn btn-primary" onClick={onPrimary}>
          {primary}
        </button>
        <Link href={GAMES_PATH} className="btn btn-outline">
          All games
        </Link>
      </div>
    </section>
  );
}
