import type { Metadata } from "next";
import KeyQuest from "./KeyQuest";
import "../games.css";
import "./key-quest.css";

export const metadata: Metadata = {
  title: "Key Quest | ComputerSteps Games",
  description: "Find the letter, number or symbol on your keyboard and press it. No timer.",
};

export default function KeyQuestPage() {
  return <KeyQuest />;
}
