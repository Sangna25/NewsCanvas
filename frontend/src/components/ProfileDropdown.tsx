import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { LogOut, Settings, User } from 'lucide-react';
import { useSession } from '../routes/SessionBoundary';
import { Logout } from './Logout';

export function ProfileDropdown() {
  const { data } = useSession();
  const username = data?.user.username ?? '';
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const location = useLocation();

  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  return <div className="account" ref={root}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}
    onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
    <button className="avatar" ref={trigger} aria-expanded={open} aria-controls={id}
      aria-label={`Account for ${username}`} onClick={() => setOpen(!open)}>
      {username.charAt(0).toUpperCase()}
    </button>
    <div className="account-panel" id={id} inert={!open}>
      <strong>Hi, {username}!</strong>
      <NavLink to="/profile" onClick={() => setOpen(false)}><User />Profile</NavLink>
      <NavLink to="/settings" onClick={() => setOpen(false)}><Settings />Settings</NavLink>
      <Logout icon={<LogOut aria-hidden="true" />} />
    </div>
  </div>;
}
