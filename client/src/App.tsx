import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout    from './components/AppLayout';
import AuthPage     from './pages/AuthPage';
import Dashboard    from './pages/Dashboard';
import JobsPage     from './pages/JobsPage';
import JobDetail    from './pages/JobDetail';
import NewJob       from './pages/NewJob';
import Settings     from './pages/Settings';

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1f2937', color: '#f9fafb', border: '1px solid #374151' }
        }} />
        <Routes>
          <Route path="/login"    element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/jobs"      element={<JobsPage />} />
              <Route path="/jobs/new"  element={<NewJob />} />
              <Route path="/jobs/:id"  element={<JobDetail />} />
              <Route path="/settings"  element={<Settings />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}
