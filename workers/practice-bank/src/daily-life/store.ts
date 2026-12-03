import { findAccountRow, identityOf } from "../accounts";
import { loadActivityEvents } from "../activity-events";
import { usernameKey, validateUsername } from "../bank";
import { json, secureRandom } from "../http";
import { firstName } from "../names";
import { sendScenarioMail } from "../mail-store";
import {
  DAILY_LIFE_CATEGORY_LABELS,
  type DailyLifeCategory,
  type DailyLifeSessionView,
  type DailyLifeTaskStatus,
  type DailyLifeTaskView,
} from "../shared/daily-life-types";
import { getSite } from "../shared/sites";
import { getDailyLifeTask, type DailyLifeRule } from "./bank";
import { GUIDANCE_LEVEL_LABELS, guidanceLevelFor, stepsFor, type GuidanceLevel } from "./guidance";
import { evaluateSessionTasks } from "./evaluator";
import { generateDailyLifeSession, type DailyLifeHistory } from "./generator";

type SessionRow = {
  id: string;
  situation_id: string;
  headline: string;
  intro: string;
  status: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
};

type TaskRow = {
  id: number;
  session_id: string;
  task_id: string;
  position: number;
  category: string;
  title: string;
  description: string;
  site_id: string;
  href: string;
  depends_on_task_id: string | null;
  rule_json: string;
  status: string;
  status_note: string | null;
  completed_event_id: number | null;
  completed_at: string | null;
  guidance_level: number;
};

type AccountInfo = { key: string; username: string; fullName: string };

async function accountOf(db: D1Database, raw: string): Promise<AccountInfo | null> {
  const checked = validateUsername(raw);
  if ("error" in checked) return null;
  const key = usernameKey(checked.username);
  const row = await findAccountRow(db, key);
  if (!row) return null;
  await db.prepare("UPDATE accounts SET last_used_at = ? WHERE username_key = ?").bind(new Date().toISOString(), key).run();
  return { key, username: row.username, fullName: identityOf(row).fullName };
}

/** How many times this learner has completed each Daily Life task before, across all sessions. */
async function completedCountsByTask(db: D1Database, key: string): Promise<Record<string, number>> {
  const { results } = await db
    .prepare(
      `SELECT t.task_id AS task_id, COUNT(*) AS count
       FROM daily_life_session_tasks t
       JOIN daily_life_sessions s ON s.id = t.session_id
       WHERE s.username_key = ? AND t.status = 'completed'
       GROUP BY t.task_id`,
    )
    .bind(key)
    .all<{ task_id: string; count: number }>();
  return Object.fromEntries(results.map((row) => [row.task_id, row.count]));
}

async function completedCountFor(db: D1Database, key: string): Promise<number> {
  const row = await db
    .prepare("SELECT COUNT(*) AS count FROM daily_life_sessions WHERE username_key = ? AND status = 'completed'")
    .bind(key)
    .first<{ count: number }>();
  return row?.count ?? 0;
}

async function findCurrentSession(db: D1Database, key: string): Promise<SessionRow | null> {
  // Prefer an active session. If none is active, return the latest session ONLY if it is completed (not abandoned/replaced).
  const active = await db
    .prepare(
      `SELECT id, situation_id, headline, intro, status, created_at, updated_at, completed_at
       FROM daily_life_sessions WHERE username_key = ? AND status = 'active' ORDER BY created_at DESC LIMIT 1`,
    )
    .bind(key)
    .first<SessionRow>();
  if (active) return active;

  const latest = await db
    .prepare(
      `SELECT id, situation_id, headline, intro, status, created_at, updated_at, completed_at
       FROM daily_life_sessions WHERE username_key = ? ORDER BY created_at DESC LIMIT 1`,
    )
    .bind(key)
    .first<SessionRow>();
  if (latest && latest.status === "completed") return latest;
  return null;
}

async function tasksFor(db: D1Database, sessionId: string): Promise<TaskRow[]> {
  const { results } = await db
    .prepare(
      `SELECT id, session_id, task_id, position, category, title, description, site_id, href, depends_on_task_id, rule_json, status, status_note, completed_event_id, completed_at, guidance_level
       FROM daily_life_session_tasks WHERE session_id = ? ORDER BY position ASC`,
    )
    .bind(sessionId)
    .all<TaskRow>();
  return results;
}

async function historyFor(db: D1Database, key: string): Promise<DailyLifeHistory> {
  const { results } = await db
    .prepare("SELECT id, situation_id FROM daily_life_sessions WHERE username_key = ? ORDER BY created_at DESC LIMIT 3")
    .bind(key)
    .all<{ id: string; situation_id: string }>();
  const recentSituationIds = results.map((row) => row.situation_id);
  const recentTaskIds: string[] = [];
  const olderTaskIds: string[] = [];
  if (results.length > 0) {
    const ids = results.map((row) => row.id);
    const taskRows = await db
      .prepare(`SELECT session_id, task_id FROM daily_life_session_tasks WHERE session_id IN (${ids.map(() => "?").join(", ")})`)
      .bind(...ids)
      .all<{ session_id: string; task_id: string }>();
    for (const row of taskRows.results) {
      if (row.session_id === ids[0]) recentTaskIds.push(row.task_id);
      else olderTaskIds.push(row.task_id);
    }
  }
  return { recentSituationIds, recentTaskIds, olderTaskIds };
}

/** The help shown for a task. The level was fixed when the session started, so it never changes mid-session. */
function guidanceFor(row: TaskRow) {
  const level: GuidanceLevel = row.guidance_level === 3 ? 3 : row.guidance_level === 2 ? 2 : 1;
  return {
    level,
    label: GUIDANCE_LEVEL_LABELS[level],
    steps: stepsFor(row.task_id, level, row.description),
  };
}

function parseRule(raw: string): DailyLifeRule | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "kind" in parsed) return parsed as DailyLifeRule;
    return null;
  } catch {
    return null;
  }
}

async function syncAndPresent(db: D1Database, account: AccountInfo, session: SessionRow): Promise<DailyLifeSessionView> {
  const taskRows = await tasksFor(db, session.id);
  const events = await loadActivityEvents(db, account.key, session.created_at);

  const inputs = taskRows.flatMap((row) => {
    const rule = parseRule(row.rule_json);
    if (!rule) return [];
    return [
      {
        id: row.id,
        taskId: row.task_id,
        title: row.title,
        dependsOnTaskId: row.depends_on_task_id,
        rule,
      },
    ];
  });

  const evaluated = evaluateSessionTasks(inputs, events, session.created_at);
  const evalById = new Map(evaluated.map((item) => [item.id, item]));
  const now = new Date().toISOString();
  const updates: D1PreparedStatement[] = [];

  for (const row of taskRows) {
    const next = evalById.get(row.id);
    if (!next) continue;
    if (
      row.status !== next.status ||
      (row.status_note ?? null) !== (next.statusNote ?? null) ||
      (row.completed_event_id ?? null) !== (next.completedEventId ?? null) ||
      (row.completed_at ?? null) !== (next.completedAt ?? null)
    ) {
      updates.push(
        db
          .prepare(
            "UPDATE daily_life_session_tasks SET status = ?, status_note = ?, completed_event_id = ?, completed_at = ? WHERE id = ?",
          )
          .bind(next.status, next.statusNote, next.completedEventId, next.completedAt, row.id),
      );
      row.status = next.status;
      row.status_note = next.statusNote;
      row.completed_event_id = next.completedEventId;
      row.completed_at = next.completedAt;
    }
  }

  const allDone = taskRows.length > 0 && taskRows.every((row) => row.status === "completed");
  let sessionStatus: "active" | "completed" = session.status === "completed" ? "completed" : "active";
  let completedAt = session.completed_at;
  let updatedAt = session.updated_at;

  if (allDone && sessionStatus !== "completed") {
    sessionStatus = "completed";
    completedAt = now;
    updatedAt = now;
    updates.push(
      db
        .prepare("UPDATE daily_life_sessions SET status = 'completed', completed_at = ?, updated_at = ? WHERE id = ?")
        .bind(now, now, session.id),
    );
  } else if (!allDone && sessionStatus === "completed") {
    // E.g. user cancelled a booking after finishing — reopen cleanly.
    sessionStatus = "active";
    completedAt = null;
    updatedAt = now;
    updates.push(
      db
        .prepare("UPDATE daily_life_sessions SET status = 'active', completed_at = NULL, updated_at = ? WHERE id = ?")
        .bind(now, session.id),
    );
  } else if (updates.length > 0) {
    updatedAt = now;
    updates.push(db.prepare("UPDATE daily_life_sessions SET updated_at = ? WHERE id = ?").bind(now, session.id));
  }

  if (updates.length > 0) await db.batch(updates);

  const titleByTaskId = new Map(taskRows.map((row) => [row.task_id, row.title]));
  const tasks: DailyLifeTaskView[] = taskRows.map((row) => {
    const category = (row.category in DAILY_LIFE_CATEGORY_LABELS ? row.category : "admin") as DailyLifeCategory;
    const site = getSite(row.site_id);
    const status: DailyLifeTaskStatus =
      row.status === "completed" || row.status === "waiting" || row.status === "needs_attention" ? row.status : "pending";
    return {
      id: row.id,
      taskId: row.task_id,
      position: row.position,
      category,
      categoryLabel: DAILY_LIFE_CATEGORY_LABELS[category],
      title: row.title,
      description: row.description,
      siteId: row.site_id,
      siteName: site?.name ?? "ComputerSteps",
      href: row.href,
      dependsOnTaskId: row.depends_on_task_id,
      dependsOnTitle: row.depends_on_task_id ? titleByTaskId.get(row.depends_on_task_id) ?? null : null,
      status,
      statusNote: row.status_note,
      completedAt: row.completed_at,
      guidance: guidanceFor(row),
    };
  });

  return {
    id: session.id,
    situationId: session.situation_id,
    headline: session.headline,
    intro: session.intro,
    status: sessionStatus,
    createdAt: session.created_at,
    updatedAt,
    completedAt,
    username: account.username,
    fullName: account.fullName,
    firstName: firstName(account.fullName, account.username),
    taskCount: tasks.length,
    completedCount: tasks.filter((task) => task.status === "completed").length,
    tasks,
  };
}

/** Loads the learner's current Daily Life session (resuming progress automatically) without generating a new one. */
export async function getDailyLife(env: Env, rawUsername: string): Promise<Response> {
  const account = await accountOf(env.BANK_DB, rawUsername);
  if (!account) return json({ error: "account_not_found" }, 404);

  const [session, completedSessionsCount] = await Promise.all([
    findCurrentSession(env.BANK_DB, account.key),
    completedCountFor(env.BANK_DB, account.key),
  ]);

  if (!session) {
    return json({
      session: null,
      completedSessionsCount,
      username: account.username,
      fullName: account.fullName,
      firstName: firstName(account.fullName, account.username),
    });
  }

  const view = await syncAndPresent(env.BANK_DB, account, session);
  const refreshedCompletedCount = view.status === "completed" ? await completedCountFor(env.BANK_DB, account.key) : completedSessionsCount;
  return json({
    session: view,
    completedSessionsCount: refreshedCompletedCount,
    username: account.username,
    fullName: account.fullName,
    firstName: firstName(account.fullName, account.username),
  });
}

/** Explicitly starts a fresh Daily Life session with a new situation and varied task combination. */
export async function createDailyLifeSession(env: Env, rawUsername: string): Promise<Response> {
  const account = await accountOf(env.BANK_DB, rawUsername);
  if (!account) return json({ error: "account_not_found" }, 404);

  const history = await historyFor(env.BANK_DB, account.key);
  const completedBefore = await completedCountsByTask(env.BANK_DB, account.key);
  const generated = generateDailyLifeSession(history, secureRandom);
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  const statements: D1PreparedStatement[] = [
    env.BANK_DB.prepare("UPDATE daily_life_sessions SET status = 'replaced', updated_at = ? WHERE username_key = ? AND status = 'active'").bind(
      now,
      account.key,
    ),
    env.BANK_DB.prepare(
      `INSERT INTO daily_life_sessions (id, username_key, situation_id, headline, intro, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'active', ?, ?)`,
    ).bind(id, account.key, generated.situation.id, generated.situation.headline, generated.situation.intro, now, now),
  ];

  generated.tasks.forEach((task, index) => {
    const initialStatus: DailyLifeTaskStatus = task.dependsOnTaskId ? "waiting" : "pending";
    statements.push(
      env.BANK_DB.prepare(
        `INSERT INTO daily_life_session_tasks
          (session_id, task_id, position, category, title, description, site_id, href, depends_on_task_id, rule_json, status, guidance_level)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        id,
        task.id,
        index + 1,
        task.category,
        task.title,
        task.description,
        task.siteId,
        task.href,
        task.dependsOnTaskId ?? null,
        JSON.stringify(task.rule),
        initialStatus,
        guidanceLevelFor(completedBefore[task.id] ?? 0),
      ),
    );
  });

  await env.BANK_DB.batch(statements);

  // Deliver any contextual emails into Westford Mail for this session (e.g., parking permit reminder or email needing a reply).
  const mailBuilders = generated.tasks
    .map((task) => getDailyLifeTask(task.id)?.sessionMail)
    .filter((builder): builder is NonNullable<typeof builder> => Boolean(builder));
  if (mailBuilders.length > 0) {
    await sendScenarioMail(env.BANK_DB, account.key, (holder) => mailBuilders.flatMap((build) => build(holder, id, now)));
  }

  const created = await env.BANK_DB.prepare(
    "SELECT id, situation_id, headline, intro, status, created_at, updated_at, completed_at FROM daily_life_sessions WHERE id = ?",
  )
    .bind(id)
    .first<SessionRow>();
  if (!created) throw new Error("Daily Life session was not saved.");

  const [view, completedSessionsCount] = await Promise.all([
    syncAndPresent(env.BANK_DB, account, created),
    completedCountFor(env.BANK_DB, account.key),
  ]);
  return json(
    {
      session: view,
      completedSessionsCount,
      username: account.username,
      fullName: account.fullName,
      firstName: firstName(account.fullName, account.username),
    },
    201,
  );
}

/** Abandons the current active Daily Life session so the learner can start again cleanly. */
export async function resetDailyLifeSession(env: Env, rawUsername: string): Promise<Response> {
  const account = await accountOf(env.BANK_DB, rawUsername);
  if (!account) return json({ error: "account_not_found" }, 404);

  const now = new Date().toISOString();
  await env.BANK_DB.prepare("UPDATE daily_life_sessions SET status = 'abandoned', updated_at = ? WHERE username_key = ? AND status = 'active'")
    .bind(now, account.key)
    .run();

  const completedSessionsCount = await completedCountFor(env.BANK_DB, account.key);
  return json({
    ok: true,
    reset: true,
    session: null,
    completedSessionsCount,
    username: account.username,
    fullName: account.fullName,
    firstName: firstName(account.fullName, account.username),
  });
}
