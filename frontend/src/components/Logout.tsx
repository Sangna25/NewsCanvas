import { type ReactNode, useState } from 'react';
import { client } from '../auth/client';
import { useSession } from '../routes/SessionBoundary';

export function Logout({ icon }: { icon?: ReactNode }) {
  const { refetch } = useSession();
  const [failed, setFailed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function logout() {
    setFailed(false);
    setIsLoggingOut(true);
    try {
      const { error } = await client.signOut();
      if (error) setFailed(true);
      await refetch();
    } catch {
      setFailed(true);
    } finally {
      setIsLoggingOut(false);
    }
  }

  return <>
    <button disabled={isLoggingOut} onClick={logout}>{icon}Log out</button>
    {failed && <p role="alert">Logout failed. Please try again.</p>}
  </>;
}
