import { Navigate } from "react-router";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const isAuthenticated = () => {
  const token = localStorage.getItem("access_token");
  const storedUser = localStorage.getItem("currentUser");
  return !!token && !!storedUser;
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  if (!isAuthenticated()) {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("access_token");
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: ProtectedRouteProps) {
  const storedUser = localStorage.getItem("currentUser");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  if (currentUser?.role !== 'admin') {
    return <Navigate to="/chat" replace />;
  }

  return <>{children}</>;
}