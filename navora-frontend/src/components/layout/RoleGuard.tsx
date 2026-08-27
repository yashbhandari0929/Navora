import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Role } from '@/types';

interface RoleGuardProps {
  allowedRoles: Role[];
}

export const RoleGuard = ({ allowedRoles }: RoleGuardProps) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Redirect to their respective dashboard if they try to access an unauthorized route
    switch (user.role) {
      case 'PROCUREMENT_HEAD':
        return <Navigate to="/procurement/dashboard" replace />;
      case 'CHARTERING_OFFICER':
        return <Navigate to="/chartering/dashboard" replace />;
      case 'SHIPBROKER':
        return <Navigate to="/broker/dashboard" replace />;
      case 'TENDER_COMMITTEE':
        return <Navigate to="/tender/dashboard" replace />;
      case 'PORT_OPERATIONS':
        return <Navigate to="/port/dashboard" replace />;
      default:
        return <Navigate to="/auth/login" replace />;
    }
  }

  return <Outlet />;
};
