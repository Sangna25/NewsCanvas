import { useEffect } from "react";
import { readingStatsKey } from "../api/user.queries";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "../api/client";
import { recordReading } from "../api/reading.api";
import { client } from "../auth/client";
import { useSession } from "../routes/SessionBoundary";

const batchMs = 30_000; //Every 30 seconds of accumulated reading time → submit to backend.
const idleMs = 60_000; //After 60 seconds without interaction → stop counting.

interface Submission {
  requestId: string;
  durationSeconds: number;
  userId: string;
  sessionId: string;
}

export function useReadingTracker(articleId?: number) {
  const { data, error } = useSession();
  const userId = data?.user.id;
  const sessionId = data?.session.id;
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    // Serialize across article navigation within the session's QueryClient.
    // scope: automatic sequential execution of mutations.
    scope: { id: "reading-activity" },
    mutationFn: async (submission: Submission) => {
      // Cookies may have changed in another tab while this submission was queued.
      const session = await client.getSession({
        fetchOptions: { signal: AbortSignal.timeout(10_000) },
      });
      if (session.error)
        throw new ApiError("Session check failed.", session.error.status);
      if (
        session.data?.user.id !== submission.userId ||
        session.data.session.id !== submission.sessionId
      )
        return;
      await recordReading(
        submission.requestId,
        submission.durationSeconds,
        AbortSignal.timeout(10_000),
      );
      return true;
    },
    onSuccess: async (recorded) => {
      if (!recorded) return;
      // A profile opened during navigation may still be fetching the old total.
      await queryClient.cancelQueries({ queryKey: readingStatsKey });
      void queryClient.invalidateQueries({ queryKey: readingStatsKey });
    },
    retry: (count, cause) =>
      count < 2 &&
      (!(cause instanceof ApiError) ||
        cause.status === 0 ||
        cause.status === 429 ||
        cause.status >= 500),
  });

  useEffect(() => {
    if (!articleId || !userId || !sessionId || error) return;

    const owner = { userId, sessionId };
    let last = performance.now();
    let idleAt = last + idleMs;
    let focused = document.hasFocus();
    let visible = document.visibilityState === "visible";
    let accumulated = 0;
    let timer: number | undefined;

    // how much valid reading since prev measurement
    function measure(now: number) {
      // A delayed callback cannot add time past the last interaction's deadline.
      if (visible && focused)
        accumulated += Math.max(0, Math.min(now, idleAt) - last);
      last = now;
    }
    // do we hvae enough acc to send to data
    function submit(flush: boolean) {
      while (accumulated >= (flush ? 1000 : batchMs)) {
        const durationSeconds = Math.min(30, Math.floor(accumulated / 1000));
        accumulated -= durationSeconds * 1000;
        mutate({ ...owner, durationSeconds, requestId: crypto.randomUUID() });
        // Generate a unique ID for each reading batch.
        // Retries reuse the same ID to prevent double-counting reading time.
      }
    }
    // decide when tracker should wake up next
    function schedule() {
      window.clearTimeout(timer);
      if (!visible || !focused || last >= idleAt) return;
      const delay = Math.min(batchMs - accumulated, idleAt - last);
      timer = window.setTimeout(() => {
        measure(performance.now());
        submit(last >= idleAt);
        schedule();
      }, Math.ceil(delay));
    }
    //This function is called automatically by the registered mouse, keyboard, scroll and touch events.
    function interact() {
      if (!visible || !focused) return;
      const now = performance.now();
      measure(now);
      idleAt = now + idleMs;
      submit(false);
      schedule();
    }

    // Measure the previous state first. Focus alone never extends the idle deadline.
    function windowChanged(event: Event) {
      measure(performance.now());
      if (event.type === "blur") focused = false;
      if (event.type === "focus") focused = true;
      visible = document.visibilityState === "visible";
      submit(!visible || last >= idleAt);
      schedule();
    }

    const events = [
      "pointerdown",
      "pointermove",
      "keydown",
      "scroll",
      "wheel",
      "touchstart",
    ];
    for (const event of events)
      window.addEventListener(event, interact, { passive: true });
    window.addEventListener("blur", windowChanged);
    window.addEventListener("focus", windowChanged);
    document.addEventListener("visibilitychange", windowChanged);
    schedule();

    return () => {
      window.clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, interact);
      window.removeEventListener("blur", windowChanged);
      window.removeEventListener("focus", windowChanged);
      document.removeEventListener("visibilitychange", windowChanged);
      measure(performance.now());
      submit(true);
    };
  }, [articleId, userId, sessionId, error, mutate]);

  //   Time	What executes	Result
  // 0s	schedule()	Timer set for 30s
  // 30s	measure()	Accumulated = 30s
  // 30s	submit(false)	Send 30s, accumulated = 0
  // 30s	schedule()	Timer set for another 30s
  // 60s	measure()	Accumulated = 30s
  // 60s	submit(true)	Send 30s, accumulated = 0
  // 60s	schedule()	Stop because idle deadline reached
  // 80s	User scrolls → interact()	Reset idle deadline to 140s
  // 80s	schedule()	Start tracking again
}
