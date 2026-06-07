import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { logout } from '../store/slices/authSlice';
import { LayoutDashboard, Briefcase, Settings, LogOut, Plus } from 'lucide-react';

const navItem = 'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors';

export default function AppLayout() {
  const dispatch  = useAppDispatch();
  const navigate  = useNavigate();
  const { user }  = useAppSelector(s => s.auth);

  const handleLogout = () => { dispatch(logout()); navigate('/login'); };

  return (
    <div className="flex min-h-screen bg-gray-950">
      {/* Sidebar */}
      <aside className="w-60 bg-gray-900 border-r border-gray-800 flex flex-col fixed h-full">
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 p-1.5 rounded-lg"><Briefcase className="w-4 h-4 text-white" /></div>
            <span className="font-bold text-white text-lg">DevHire</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <NavLink to="/dashboard" className={({ isActive }) => `${navItem} ${isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}>
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </NavLink>
          <NavLink to="/jobs" end className={({ isActive }) => `${navItem} ${isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}>
            <Briefcase className="w-4 h-4" /> Applications
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => `${navItem} ${isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}>
            <Settings className="w-4 h-4" /> Settings
          </NavLink>
        </nav>

        <div className="p-3 border-t border-gray-800">
          <NavLink to="/jobs/new" className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-medium px-3 py-2.5 rounded-lg text-sm mb-3 transition-colors justify-center">
            <Plus className="w-4 h-4" /> Add Job
          </NavLink>
          <div className="flex items-center justify-between px-1">
            <span className="text-gray-400 text-sm truncate">{user?.name}</span>
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 p-1 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-60 flex-1 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
