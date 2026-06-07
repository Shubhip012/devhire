import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchStats } from '../store/slices/jobsSlice';
import { Briefcase, TrendingUp, Calendar, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';

const STATUS_COLORS: Record<string, string> = {
  wishlist: '#6366f1', applied: '#3b82f6', interview: '#f59e0b', offer: '#10b981', rejected: '#ef4444'
};

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { stats } = useAppSelector(s => s.jobs);
  const { user }  = useAppSelector(s => s.auth);

  useEffect(() => { dispatch(fetchStats()); }, [dispatch]);

  const pieData = stats ? Object.entries(stats.stats)
    .filter(([, v]) => (v as number) > 0)
    .map(([k, v]) => ({ name: k, value: v as number })) : [];

  // Last 7 days activity
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString('en', { weekday: 'short' });
    const count = stats?.recentJobs?.filter((j: any) =>
      new Date(j.createdAt).toDateString() === d.toDateString()
    ).length || 0;
    return { label, count };
  });

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 text-sm">{label}</span>
        <div className={`p-2 rounded-lg ${color}`}><Icon className="w-4 h-4 text-white" /></div>
      </div>
      <div className="text-3xl font-bold text-white">{value ?? '—'}</div>
    </div>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Good day, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-400 mt-1">Here's your job hunt at a glance.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Briefcase}  label="Total Applied"    value={stats?.total}           color="bg-blue-600" />
        <StatCard icon={Calendar}   label="Interviews"       value={stats?.stats?.interview} color="bg-amber-500" />
        <StatCard icon={Award}      label="Offers"           value={stats?.stats?.offer}     color="bg-emerald-500" />
        <StatCard icon={TrendingUp} label="Response Rate"    value={stats ? `${stats.responseRate}%` : null} color="bg-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Applications by Status</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || '#6b7280'} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-[220px] text-gray-500">No data yet</div>}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Applications This Week</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={last7}>
              <XAxis dataKey="label" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }} />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-gradient-to-r from-brand-700 to-brand-600 rounded-xl p-6 flex items-center justify-between">
        <div>
          <h3 className="text-white font-semibold text-lg">Ready to add a new application?</h3>
          <p className="text-blue-200 text-sm mt-1">Track it, analyze fit, generate a cover letter — all in one place.</p>
        </div>
        <Link to="/jobs/new" className="bg-white text-brand-700 font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2 hover:bg-blue-50 transition-colors whitespace-nowrap">
          Add Job <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
