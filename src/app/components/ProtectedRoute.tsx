import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/app/contexts/AuthContext';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, mustChangePassword } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0F4F7]">
        <div className="w-8 h-8 border-2 border-[#5BB8BE] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (mustChangePassword) return <Navigate to="/admin/change-password" replace />;

  return <>{children}</>;
}
