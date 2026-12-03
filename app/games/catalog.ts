export const GAMES_NAME = "Games";
export const GAMES_PATH = "/games/";

export type GameListing = {
  id: string;
  title: string;
  summary: string;
  href: string | null;
  status: "play" | "later";
};

export const GAMES: readonly GameListing[] = [
  {
    id: "key-quest",
    title: "Key Quest",
    summary: "A letter, number or symbol appears. Find that key on your keyboard and press it.",
    href: "/games/key-quest/",
    status: "play",
  },
  {
    id: "keyboard-racers",
    title: "Keyboard Racers",
    summary: "Two characters race. Press a character's key and that racer moves towards the finish.",
    href: "/games/keyboard-racers/",
    status: "play",
  },
  {
    id: "road-sweeper",
    title: "Road Sweeper",
    summary: "A straight road. Press Drive and litter appears ahead. The lorry drives up to it, then you press that letter, number or symbol.",
    href: "/games/road-sweeper/",
    status: "play",
  },
  {
    id: "over-the-edge",
    title: "Over the Edge",
    summary: "A tile stands on a cliff. Press its key and send it over the edge.",
    href: "/games/over-the-edge/",
    status: "play",
  },
  {
    id: "target-stall",
    title: "Target Stall",
    summary: "Three plates, three letters. Press a letter and that plate drops.",
    href: "/games/target-stall/",
    status: "play",
  },
  {
    id: "colour-pots",
    title: "Flags",
    summary: "A country flag is shown. Click that flag, or find its name in the list.",
    href: "/games/colour-pots/",
    status: "play",
  },
  {
    id: "screen-explorer",
    title: "Screen Explorer",
    summary: "Click an icon once. Click an icon twice to open it. The same jobs come around again.",
    href: "/games/screen-explorer/",
    status: "play",
  },
];
