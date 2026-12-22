import { Navigate, Outlet } from "react-router";
import { useSession } from "./SessionBoundary";

export function GuestRoute() {
  const { data } = useSession();
  // unauthenticated can only go to sign in
  if (!data) return <Outlet />;
  return <Navigate replace to={data.user.username ? "/home" : "/onboarding"} />;
}
