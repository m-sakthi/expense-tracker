import { Navigate, Outlet } from 'react-router-dom';

export const ProtectedRoute = ({ session }: { session: unknown }) => {
  return session ? <Outlet /> : <Navigate to="/login" />;
};