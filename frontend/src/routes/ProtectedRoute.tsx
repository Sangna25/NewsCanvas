import { Navigate, Outlet } from "react-router";
import { useSession } from "./SessionBoundary";

export function ProtectedRoute() {
  const { data } = useSession();
  // check session
  if (!data) return <Navigate replace to="/signin" />;
  // check if username
  return data.user.username ? (
    <Outlet />
  ) : (
    <Navigate replace to="/onboarding" />
  );
}
