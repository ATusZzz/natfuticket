import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthSessionContext } from './AuthSessionContext.js';
import { fetchCurrentUser, logoutAccount } from '../services/auth.js';
import { onUnauthorized } from '../services/api.js';

const authenticationPaths = new Set(['/dang-nhap', '/quen-mat-khau', '/xac-thuc-otp']);

export default function AuthSessionProvider({ children }) {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const skipSessionRestore = authenticationPaths.has(pathname.replace(/\/+$/, ''));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const requestId = useRef(0);
  const sessionRestored = useRef(false);
  const invalidateRequests = useCallback(() => {
    ++requestId.current;
  }, []);

  const updateUserProfile = useCallback((profile) => {
    ++requestId.current;
    setUser((current) =>
      current?.userId === profile.userId
        ? {
            ...current,
            fullName: profile.fullName,
            phone: profile.phone,
            avatarUrl: profile.avatarUrl,
          }
        : current,
    );
  }, []);

  const refreshUser = useCallback(async () => {
    const id = ++requestId.current;
    setAuthLoading(true);
    setAuthError('');
    try {
      const currentUser = await fetchCurrentUser();
      if (id === requestId.current) setUser(currentUser);
      return currentUser;
    } catch (error) {
      if (id === requestId.current) {
        setUser(null);
        if (error.status !== 401) setAuthError(error.message);
      }
      throw error;
    } finally {
      if (id === requestId.current) {
        sessionRestored.current = true;
        setAuthLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.removeItem('natfu-ticket.demo-user');
    } catch {
      // Không cần browser storage để khôi phục phiên từ cookie.
    }
    if (skipSessionRestore) {
      setAuthLoading(false);
    } else if (!sessionRestored.current) {
      void refreshUser().catch(() => {});
    }
    return invalidateRequests;
  }, [skipSessionRestore, refreshUser, invalidateRequests]);

  const clearSession = useCallback(() => {
    ++requestId.current;
    sessionRestored.current = true;
    setUser(null);
    setAuthError('');
    setAuthLoading(false);
  }, []);

  useEffect(() => {
    if (!user || skipSessionRestore) return;
    let verifying = false;
    let active = true;
    const unsubscribe = onUnauthorized(async () => {
      if (verifying) return;
      verifying = true;
      const id = requestId.current;
      try {
        // Xác nhận lại phiên vì một API có thể trả 401 cho lỗi riêng của thao tác.
        await fetchCurrentUser({ allowRefresh: false });
      } catch (error) {
        if (!active || id !== requestId.current || error.status !== 401) return;
        clearSession();
        navigate('/dang-nhap', { replace: true, state: { returnTo: pathname + search + hash } });
      } finally {
        verifying = false;
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [user, skipSessionRestore, clearSession, navigate, pathname, search, hash]);

  async function signOut() {
    await logoutAccount();
    clearSession();
  }

  function clearUserForEmail(email) {
    if (user?.email?.toLowerCase() !== email) return;
    clearSession();
  }

  return (
    <AuthSessionContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authLoading,
        authError,
        refreshUser,
        updateUserProfile,
        signOut,
        clearUserForEmail,
      }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}
