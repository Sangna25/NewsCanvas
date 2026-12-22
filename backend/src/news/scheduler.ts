import { schedule } from "node-cron";
import { syncNews } from "./sync.js";

// define schedules : 0min 6hr *day *month *weekday
const schedules = [
  ["0 6 * * *", ["politics", "international"]],
  ["0 12 * * *", ["business", "technology"]],
  ["0 18 * * *", ["health", "sports"]],
  ["0 0 * * *", ["culture", "crime"]],
] as const;

export function startNewsScheduler() {
  if (process.env.NEWS_SYNC_ENABLED !== "true") return;

  let stopping = false;
  const running = new Set<Promise<void>>(); // current executing scheduling jobs
  // expression : time in schedules
  const tasks = schedules.map(([expression, categories]) =>
    // schedule is node-cron schedule function
    schedule(
      expression,
      async () => {
        if (stopping) return;
        const job = syncNews(categories)
          .then((result) => {
            if (!result)
              console.warn("News sync skipped: another run holds the lock.");
            else if (result.status !== "Success") {
              console.error("News sync", result.id, result.status);
            }
          })
          .catch(() => {
            console.error("News sync failed for", categories.join(", "));
          });
        // active job
        running.add(job);
        await job; // wait to complete
        running.delete(job); // remove the completed job
      },
      { timezone: "Asia/Kolkata" },
    ),
  );

  return async () => {
    stopping = true;
    await Promise.all(tasks.map((task) => task.destroy()));
    // Let active runs finalize SyncLog and release their advisory locks.
    await Promise.all(running);
  };
}
