import type { Metadata } from "next";
import Cliff from "./Cliff";
import "../games.css";
import "./cliff.css";

export const metadata: Metadata = {
  title: "Over the Edge | ComputerSteps Games",
  description: "Press the key on the tile and send it over the cliff. No timer.",
};

export default function CliffPage() {
  return <Cliff />;
}
