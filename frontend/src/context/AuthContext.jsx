import { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser } from '../api/authApi';

const TOKEN_KEY = 'openpath_token';
const USER_KEY = 'openpath_user';
const WELCOME_KEY = 'openpath_welcome_msg';

const AuthContext = createContext(null);

/**
 * Keeps the logged-in user and JWT available across page refreshes.
 * - While a saved token is being verified on initial load, `initializing`
 *   stays true so ProtectedRoute shows a loader rather than flashing /login.
 * - Plaintext passwords are never stored in browser storage.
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
    } catch {
      return null;
    }
  });
  const [welcomeMessage, setWelcomeMessage] = useState(
    () => sessionStorage.getItem(WELCOME_KEY) || ''
  );

  const [initializing, setInitializing] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  function saveSession(newToken, newUser, nextWelcomeMessage = '') {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    if (nextWelcomeMessage) {
      sessionStorage.setItem(WELCOME_KEY, nextWelcomeMessage);
      setWelcomeMessage(nextWelcomeMessage);
    }
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(WELCOME_KEY);
    setToken(null);
    setUser(null);
    setWelcomeMessage('');
  }

  function dismissWelcome() {
    sessionStorage.removeItem(WELCOME_KEY);
    setWelcomeMessage('');
  }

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
      } catch {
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

    const handleSessionExpired = () => {
      if (!cancelled) {
        clearSession();
      }
    };

    const handleStorageSync = (event) => {
      if (event.key === TOKEN_KEY && !event.newValue) {
        clearSession();
      }
    };

    window.addEventListener('openpath:session-expired', handleSessionExpired);
    window.addEventListener('storage', handleStorageSync);
    return () => {
      cancelled = true;
      window.removeEventListener('openpath:session-expired', handleSessionExpired);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    initializing,
    welcomeMessage,
    dismissWelcome,
    saveSession,
    logout: clearSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
