import { Navigate, Outlet } from 'react-router';
import { useSession } from './SessionBoundary';

export function OnboardingRoute() {
  const { data } = useSession();
  if (!data) return <Navigate replace to="/signin" />;
  return data.user.username ? <Navigate replace to="/home" /> : <Outlet />;
}
