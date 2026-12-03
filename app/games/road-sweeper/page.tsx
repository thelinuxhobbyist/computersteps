import type { Metadata } from "next";
import RoadSweeper from "./RoadSweeper";
import "../games.css";
import "./road.css";

export const metadata: Metadata = {
  title: "Road Sweeper | ComputerSteps Games",
  description: "A straight road. Press Drive, the lorry moves up to the litter, then press that letter, number or symbol. No timer.",
};

export default function RoadSweeperPage() {
  return <RoadSweeper />;
}
