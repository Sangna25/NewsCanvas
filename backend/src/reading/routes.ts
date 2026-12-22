import type { RequestHandler } from "express";
import { z } from "zod";
import { frontend } from "../auth/auth.js";
import { prisma } from "../lib/prisma.js";

// Store the reader's calendar date as UTC midnight for Prisma's PostgreSQL DATE.
export function readingDate(timeZone: string, instant = new Date()) {
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone }).format(instant);
  return new Date(date + "T00:00:00Z");
}

export const readingStats: RequestHandler = async (_req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: res.locals.userId },
    select: {
      timezone: true,
      readingActivities: {
        select: { date: true, durationSeconds: true },
        orderBy: { date: "asc" },
      },
    },
  });
  if (!user) return res.status(404).json({ message: "User not found." });

  //86_400_000 is the number of milliseconds in 24 hours.
  const day = 86_400_000;
  const today = readingDate(user.timezone).getTime();
  let totalReadingSeconds = 0;
  let longestStreak = 0;
  let currentStreak = 0;
  let last: number | undefined;

  for (const { date, durationSeconds } of user.readingActivities) {
    totalReadingSeconds += durationSeconds;
    const time = date.getTime();
    //Skip days with less than 30 seconds or future dates for streak calculation.
    if (durationSeconds < 30 || time > today) continue;
    currentStreak =
      last !== undefined && time - last === day ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
    last = time;
  }

  if (last === undefined || today - last > day) currentStreak = 0;
  res.json({ totalReadingSeconds, currentStreak, longestStreak });
};

const submission = z.strictObject({
  requestId: z.uuid(),
  durationSeconds: z.int().min(1).max(30),
});

export const recordReading: RequestHandler = async (req, res) => {
  if (req.headers.origin !== frontend || !req.is("application/json")) {
    return res.status(403).json({ message: "Request denied." });
  }
  const parsed = submission.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Provide a UUID requestId and an integer durationSeconds from 1 to 30.",
    });
  }

  const userId: number = res.locals.userId;
  const { requestId, durationSeconds } = parsed.data;
  await prisma.$transaction(async (tx) => {
    // Claim the key before incrementing. A rollback releases it for a retry.
    const claim = await tx.readingSubmission.createMany({
      data: { userId, requestId },
      skipDuplicates: true,
    });
    if (!claim.count) return;

    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { timezone: true },
    });
    const date = readingDate(user.timezone);
    await tx.readingActivity.upsert({
      where: { userId_date: { userId, date } },
      create: { userId, date, durationSeconds },
      update: { durationSeconds: { increment: durationSeconds } },
    });
  });
  res.status(204).end();
};
