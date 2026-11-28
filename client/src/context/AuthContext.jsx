import React, { createContext, useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import * as authService from '../services/authService';
import { api, setUnauthorizedHandler } from '../api/client';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [mongoUser, setMongoUser] = useState(null);
  const [mongoBusiness, setMongoBusiness] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured());
  const [authError, setAuthError] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(!isFirebaseConfigured());
  const [demoAccountId, setDemoAccountId] = useState('demo-freshmart');

  const lastFetchedUid = useRef(null);

  const fetchMongoProfile = useCallback(async (fbUser) => {
    if (!fbUser) {
      setMongoUser(null);
      setMongoBusiness(null);
      lastFetchedUid.current = null;
      return;
    }
    if (lastFetchedUid.current === fbUser.uid) return;
    lastFetchedUid.current = fbUser.uid;
    try {
      const data = await api.auth.me();
      setMongoUser(data.user);
      setMongoBusiness(data.business || null);
      setAuthError('');
    } catch (err) {
      lastFetchedUid.current = null;
      setAuthError(err.message);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(async () => {
      await authService.logoutUser();
      setCurrentUser(null);
      setMongoUser(null);
      setMongoBusiness(null);
      setAuthError('Your session has expired. Please sign in again.');
    });
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured() || !auth) {
      setLoading(false);
      return undefined;
    }

    authService.handleGoogleRedirectResult().catch((err) => {
      setAuthError(authService.mapFirebaseAuthError(err));
    });

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setCurrentUser(fbUser);
      if (fbUser) {
        setIsDemoMode(false);
        await fetchMongoProfile(fbUser);
      } else {
        setMongoUser(null);
        setMongoBusiness(null);
        lastFetchedUid.current = null;
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchMongoProfile]);

  const loginWithEmail = async (email, password, rememberMe = true) => {
    setAuthError('');
    try {
      const { user } = await authService.loginWithEmail(email, password, rememberMe);
      setIsDemoMode(false);
      await fetchMongoProfile(user);
      return user;
    } catch (err) {
      const msg = authService.mapFirebaseAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const registerWithEmail = async (payload) => {
    setAuthError('');
    try {
      const { user } = await authService.registerWithEmail(payload);
      setIsDemoMode(false);
      await fetchMongoProfile(user);
      return user;
    } catch (err) {
      const msg = authService.mapFirebaseAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const loginWithGoogle = async () => {
    setAuthError('');
    try {
      const res = await authService.loginWithGoogle();
      if (!res.redirected && res.user) {
        setIsDemoMode(false);
        await fetchMongoProfile(res.user);
      }
      return res;
    } catch (err) {
      const msg = authService.mapFirebaseAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const resetPassword = async (email) => {
    setAuthError('');
    try {
      await authService.resetPassword(email);
    } catch (err) {
      // Do not reveal whether the email exists unless it's a rate/network error
      if (err?.code === 'auth/too-many-requests' || err?.code === 'auth/network-request-failed') {
        const msg = authService.mapFirebaseAuthError(err);
        setAuthError(msg);
        throw new Error(msg);
      }
    }
  };

  const logout = async () => {
    try {
      if (currentUser) {
        await api.auth.logout().catch(() => {});
      }
      await authService.logoutUser();
    } finally {
      setCurrentUser(null);
      setMongoUser(null);
      setMongoBusiness(null);
      setIsDemoMode(false);
      setDemoAccountId('demo-freshmart');
      lastFetchedUid.current = null;
    }
  };

  const refreshProfile = async () => {
    if (!currentUser) return;
    lastFetchedUid.current = null;
    await fetchMongoProfile(currentUser);
  };

  const enterDemoMode = (accountId = 'demo-freshmart') => {
    const safeId = typeof accountId === 'string' ? accountId : 'demo-freshmart';
    setAuthError('');
    setDemoAccountId(safeId);
    setIsDemoMode(true);
  };

  const switchDemoAccount = (accountId) => {
    if (typeof accountId !== 'string') return;
    setAuthError('');
    setDemoAccountId(accountId);
    setIsDemoMode(true);
  };

  const isAdmin = Boolean(
    mongoUser?.role === 'ADMIN' || (isDemoMode && demoAccountId === 'demo-admin')
  );

  const value = {
    currentUser,
    mongoUser,
    mongoBusiness,
    loading,
    isAuthenticated: Boolean(currentUser && mongoUser),
    isDemoMode,
    demoAccountId,
    isAdmin,
    authError,
    setAuthError,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    resetPassword,
    logout,
    refreshProfile,
    enterDemoMode,
    switchDemoAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
