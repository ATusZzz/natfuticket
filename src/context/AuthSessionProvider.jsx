import { useEffect, useState } from 'react';
import { AuthSessionContext } from './AuthSessionContext.js';

const storageKey = 'natfu-ticket.demo-user';

function readDemoUser() {
  try {
    const user = JSON.parse(sessionStorage.getItem(storageKey));
    return user?.mode === 'demo' && typeof user.email === 'string' && user.email.trim() ? user : null;
  } catch {
    return null;
  }
}

export default function AuthSessionProvider({ children }) {
  const [user, setUser] = useState(readDemoUser);

  useEffect(() => {
    try {
      if (user) sessionStorage.setItem(storageKey, JSON.stringify(user));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // The menu still works in memory when browser storage is unavailable.
    }
  }, [user]);

  // UI-only session until the project's authentication API is connected.
  // Passwords and authentication tokens are never stored by this demo.
  function signInDemo(email) {
    setUser({ email: email.trim(), mode: 'demo' });
  }

  return (
    <AuthSessionContext.Provider
      value={{ user, isAuthenticated: Boolean(user), signInDemo, signOut: () => setUser(null) }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}
