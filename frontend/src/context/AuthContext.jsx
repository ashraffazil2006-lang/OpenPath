import { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser } from '../api/authApi';

const TOKEN_KEY = 'openpath_token';
const USER_KEY = 'openpath_user';

const AuthContext = createContext(null);

/**
 * Keeps the logged-in user and JWT available to every component.
 * - On first load, if a token exists, it asks GET /api/auth/me to verify it.
 * - saveSession() is called after a successful login.
 * - logout() clears both the token and the user.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem(USER_KEY);
    if (!savedUser) {
      return null;
    }
    try {
      return JSON.parse(savedUser);
    } catch (error) {
      return null;
    }
  });

  // "initializing" is true while we verify a saved token with the backend.
  const [initializing, setInitializing] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    let cancelled = false;

    async function verifySavedSession() {
      const savedToken = localStorage.getItem(TOKEN_KEY);

      if (!savedToken) {
        setInitializing(false);
        return;
      }

      try {
        const freshUser = await getCurrentUser();
        if (!cancelled) {
          localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
          setUser(freshUser);
        }
      } catch (error) {
        // Token expired or invalid -> clear the session.
        if (!cancelled) {
          clearSession();
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    }

    verifySavedSession();
    return () => {
      cancelled = true;
    };
  }, []);

  function saveSession(newToken, newUser) {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    initializing,
    saveSession,
    logout: clearSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Small custom hook so components can read auth state easily.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
