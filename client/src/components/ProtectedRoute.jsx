import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { LoadingState } from './ui/StateViews';

export function ProtectedRoute({ children, fallback }) {
  const { isAuthenticated, isDemoMode, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center">
        <LoadingState message="Checking authentication..." />
      </div>
    );
  }

  if (!isAuthenticated && !isDemoMode) {
    return fallback || null;
  }

  return children;
}
