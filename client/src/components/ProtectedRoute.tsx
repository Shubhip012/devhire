import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchMe } from '../store/slices/authSlice';

export default function ProtectedRoute() {
  const dispatch = useAppDispatch();
  const { token, user, loading } = useAppSelector(s => s.auth);

  useEffect(() => {
    if (token && !user) dispatch(fetchMe());
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;
  if (loading && !user) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 text-gray-400">Loading...</div>
  );
  return <Outlet />;
}
