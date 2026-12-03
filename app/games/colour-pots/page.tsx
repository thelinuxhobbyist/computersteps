import type { Metadata } from "next";
import ColourPots from "./ColourPots";
import "../games.css";
import "./colour.css";

export const metadata: Metadata = {
  title: "Flags | ComputerSteps Games",
  description: "A country flag is shown. Click that flag, or find its name in the list. The same flags come around again. No timer.",
};

export default function ColourPotsPage() {
  return <ColourPots />;
}
