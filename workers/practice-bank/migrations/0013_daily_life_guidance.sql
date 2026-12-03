-- Step-by-step help for Daily Life tasks. The level (1 = full steps, 2 = short, 3 = goal only)
-- is set when a session starts, based on how often the learner has already completed the task.
ALTER TABLE daily_life_session_tasks ADD COLUMN guidance_level INTEGER NOT NULL DEFAULT 1;
