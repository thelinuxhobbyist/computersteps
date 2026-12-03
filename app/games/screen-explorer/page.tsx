import type { Metadata } from "next";
import Explorer from "./Explorer";
import "../games.css";
import "./explorer.css";

export const metadata: Metadata = {
  title: "Screen Explorer | ComputerSteps Games",
  description: "Click an icon once, then click icons twice to open them. The same jobs come around again. No timer.",
};

export default function ScreenExplorerPage() {
  return <Explorer />;
}
