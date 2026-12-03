import { corsHeaders, json, readJson } from "./http";
import { mergeSaves, parseJournal, parsePlayerState } from "./shared/player";
import { isPlayerId } from "./shared/settings";
import { readPlayer, storedSound, writeJournal, writePlayer, type GamesBucket, type GamesDb } from "./store";

export type Env = {
  GAMES_DB: GamesDb;
  GAMES_BUCKET: GamesBucket;
};

async function showPlayer(env: Env, playerId: string): Promise<Response> {
  if (!isPlayerId(playerId)) return json({ error: "bad_player" }, 400);
  const player = await readPlayer(env.GAMES_DB, playerId);
  if (!player) return json({ error: "not_found" }, 404);
  return json({ player });
}

async function savePlayer(request: Request, env: Env, playerId: string): Promise<Response> {
  const body = await readJson(request);
  const incoming = parsePlayerState(playerId, body);
  if (!incoming || !body) return json({ error: "bad_request" }, 400);

  const stored = await readPlayer(env.GAMES_DB, playerId);
  const player = stored ? mergeSaves(incoming, stored) : incoming;
  const now = new Date().toISOString();
  await writePlayer(env.GAMES_DB, player, now);

  const journal = parseJournal(body.journal);
  if (journal) {
    try {
      await writeJournal(env.GAMES_BUCKET, player.playerId, journal, now);
    } catch (error) {
      console.error(JSON.stringify({ message: "Games journal was not stored", error: String(error) }));
    }
  }

  return json({ player });
}

async function route(request: Request, env: Env, pathname: string): Promise<Response> {
  const player = pathname.match(/^\/players\/([^/]+)$/);
  if (player) {
    const playerId = decodeURIComponent(player[1]);
    if (request.method === "GET") return showPlayer(env, playerId);
    if (request.method === "PUT") return savePlayer(request, env, playerId);
  }

  const sound = pathname.match(/^\/sounds\/([a-z]+)$/);
  if (request.method === "GET" && sound) {
    const stored = await storedSound(env.GAMES_BUCKET, sound[1]);
    if (!stored) return json({ error: "not_found" }, 404);
    return new Response(stored.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/wav",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  if (request.method === "GET" && pathname === "/") {
    return new Response("ComputerSteps Games are running.", { headers: corsHeaders });
  }
  return json({ error: "not_found" }, 404);
}

const gamesWorker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    const { pathname } = new URL(request.url);
    try {
      return await route(request, env, pathname);
    } catch (error) {
      console.error(JSON.stringify({ message: "ComputerSteps Games request failed", path: pathname, error: String(error) }));
      return json({ error: "server_error" }, 500);
    }
  },
};

export default gamesWorker;
