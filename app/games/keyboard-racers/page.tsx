import type { Metadata } from "next";
import Racers from "./Racers";
import "../games.css";
import "./racers.css";

export const metadata: Metadata = {
  title: "Keyboard Racers | ComputerSteps Games",
  description: "Press the keys for two characters and race them to the finish. No timer.",
};

export default function KeyboardRacersPage() {
  return <Racers />;
}
