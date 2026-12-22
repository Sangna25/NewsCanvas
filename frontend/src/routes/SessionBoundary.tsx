import { createContext, useContext, useEffect, useState } from "react";
import { QueryProvider } from "../api/QueryProvider";
import { Outlet } from "react-router";
import { client } from "../auth/client";

const SessionContext = createContext<ReturnType<
  typeof client.useSession
> | null>(null);

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("SessionBoundary is required");
  return session;
}

export function SessionBoundary() {
  const session = client.useSession();
  const { data, isPending, error, refetch } = session;
  const [checked, setChecked] = useState(false);

  const expiresAt = data?.session?.expiresAt;
  const expiry = expiresAt instanceof Date ? expiresAt.getTime() : undefined;

  const invalid =
    data != null &&
    (!Number.isFinite(expiry) ||
      typeof data.user?.email !== "string" ||
      (data.user.username != null && typeof data.user.username !== "string"));

  const failed = invalid || Boolean(error && error.status !== 401);

  useEffect(() => {
    if (!isPending && !failed) setChecked(true);
  }, [isPending, failed]);

  // auto checks if user is authenticated or not
  useEffect(() => {
    if (!expiry) return;
    const timer = setTimeout(
      () => void refetch(),
      Math.max(0, expiry - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [expiry, refetch]);

  // Signed-out focus checks set isPending again. Keep the OTP form mounted.
  return (
    <SessionContext.Provider value={session}>
      {!checked && !failed && <p>Checking session...</p>}
      {failed && (
        <p role="alert">
          Could not check your session.{" "}
          <button onClick={() => refetch()}>Retry</button>
        </p>
      )}
      {checked && !invalid && (
        <div hidden={failed}>
          {/* Remount the cache on account or session changes, never on focus refetches. */}
          <QueryProvider key={data ? data.user.id + ":" + data.session.id : "guest"}>
            <Outlet />
          </QueryProvider>
        </div>
      )}
    </SessionContext.Provider>
  );
}
