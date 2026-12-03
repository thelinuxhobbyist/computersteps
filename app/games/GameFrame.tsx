"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { PlayerState } from "../../workers/games/src/shared/player";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import { GAMES_PATH } from "./catalog";
import PlaySettings from "./PlaySettings";

type SettingsPatch = Partial<Pick<PlayerState, "soundOn" | "textScale" | "contrast" | "racePace">>;

export default function GameFrame({
  title,
  shellClass,
  save,
  onChange,
  children,
}: {
  title: string;
  shellClass: string;
  save: PlayerState | null;
  onChange: (patch: SettingsPatch) => void;
  children: ReactNode;
}) {
  return (
    <div className="site">
      <SiteHeader />
      <main
        className={`play-shell ${shellClass}`}
        data-contrast={save?.contrast ?? "standard"}
        data-scale={save?.textScale ?? "large"}
      >
        <div className="wrap">
          <div className="play-top">
            <div>
              <Link href={GAMES_PATH} className="play-back">
                All games
              </Link>
              <p className="scene-brand">{title}</p>
            </div>
            {save ? <PlaySettings save={save} onChange={onChange} /> : null}
          </div>
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
