import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ admin = false, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-brand" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}
