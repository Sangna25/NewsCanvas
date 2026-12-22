import "dotenv/config";
import { app } from "./app.js";
import { prisma } from "./lib/prisma.js";
import { startNewsScheduler } from "./news/scheduler.js";

const port = Number(process.env.PORT || 3000);

const server = app.listen(port, () => {
  console.log(`NewsCanvas listening on port ${port}`);
  const stopScheduler = startNewsScheduler();
  //server.ts initiates shutdown first and internally calls the scheduler's shutdown function.
  async function shutdown() {
    //tells Node.js to execute shutdown() whenever either signal is received.
    process.off("SIGINT", shutdown);
    process.off("SIGTERM", shutdown);
    try {
      const closed = new Promise<void>((resolve) =>
        server.close(() => resolve()),
      );
      await Promise.all([closed, stopScheduler?.()]);
      // last disconnect prisma after both shutdown done
      await prisma.$disconnect();
    } catch {
      console.error("Backend shutdown failed.");
      process.exitCode = 1; // termination with error
    }
  }
  //inside shutdown(), we remove both listeners:
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
});

// Both are triggered by shutdown
//- SIGINT — typically when you press Ctrl+C.
// - SIGTERM — a termination request, commonly sent during deployment or server shutdown.
