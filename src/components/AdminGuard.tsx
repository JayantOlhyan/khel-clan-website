import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import SystemState from './SystemState';

// Admin access requires a Firebase custom claim `admin: true` (set server-side).
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    let revision = 0;

    // Only admin routes need Firebase. Missing configuration must deny
    // access without preventing the public application from starting.
    async function subscribe() {
      if (!import.meta.env.VITE_FIREBASE_API_KEY) {
        setIsAdmin(false);
        return;
      }
      const [{ auth }, { onIdTokenChanged }] = await Promise.all([
        import('../lib/firebase'),
        import('firebase/auth'),
      ]);
      if (!active) return;
      unsubscribe = onIdTokenChanged(auth, async (user) => {
        const current = ++revision;
        setIsAdmin(user ? null : false);
        if (!user) return;
        try {
          const token = await user.getIdTokenResult();
          if (active && current === revision) setIsAdmin(token.claims.admin === true);
        } catch {
          if (active && current === revision) setIsAdmin(false);
        }
      }, () => {
        revision++;
        if (active) setIsAdmin(false);
      });
    }

    subscribe().catch(() => {
      if (active) setIsAdmin(false);
    });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  if (isAdmin === null) return <p role="status">Checking admin access…</p>;

  if (!isAdmin) {
    return (
      <SystemState
        icon={ShieldAlert}
        title="403 - Admin Access Restricted"
        description="You do not have administrative permissions to view this portal. Access is restricted to authorized personnel."
        actionText="Return to Homepage"
        actionLink="/"
        isFullPage={true}
        iconColor="text-brand-flame"
      />
    );
  }

  return <>{children}</>;
}
