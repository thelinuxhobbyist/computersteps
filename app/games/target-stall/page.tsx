import type { Metadata } from "next";
import Targets from "./Targets";
import "../games.css";
import "./targets.css";

export const metadata: Metadata = {
  title: "Target Stall | ComputerSteps Games",
  description: "Press a letter on a plate and that plate drops. No timer.",
};

export default function TargetStallPage() {
  return <Targets />;
}
