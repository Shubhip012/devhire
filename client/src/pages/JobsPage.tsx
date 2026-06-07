import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchJobs, deleteJob, updateJob, type Job } from '../store/slices/jobsSlice';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUSES = ['wishlist','applied','interview','offer','rejected'];
const STATUS_STYLES: Record<string, string> = {
  wishlist:  'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  applied:   'bg-blue-500/20 text-blue-300 border-blue-500/30',
  interview: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  offer:     'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  rejected:  'bg-red-500/20 text-red-300 border-red-500/30',
};
const PRIORITY_DOT: Record<string, string> = { low: 'bg-gray-400', medium: 'bg-amber-400', high: 'bg-red-400' };

export default function JobsPage() {
  const dispatch = useAppDispatch();
  const { jobs, loading } = useAppSelector(s => s.jobs);
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState('all');

  useEffect(() => { dispatch(fetchJobs(undefined)); }, [dispatch]);

  const filtered = jobs.filter(j => {
    const matchStatus = filter === 'all' || j.status === filter;
    const matchSearch = !search || j.company.toLowerCase().includes(search.toLowerCase()) || j.role.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!confirm('Delete this application?')) return;
    await dispatch(deleteJob(id));
    toast.success('Deleted');
  };

  const handleStatusChange = async (job: Job, status: string) => {
    await dispatch(updateJob({ id: job._id, data: { status } }));
    toast.success(`Moved to ${status}`);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Applications</h1>
        <Link to="/jobs/new" className="bg-brand-600 hover:bg-brand-700 text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> Add Job
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search company or role..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-brand-500" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${filter === s ? 'bg-brand-600 text-white' : 'bg-gray-900 text-gray-400 border border-gray-700 hover:border-gray-500'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Job Cards */}
      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 mb-4">No applications found.</p>
          <Link to="/jobs/new" className="text-brand-500 hover:underline">Add your first one →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(job => (
            <Link key={job._id} to={`/jobs/${job._id}`}
              className="block bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-5 transition-all group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${PRIORITY_DOT[job.priority]}`} />
                    <h3 className="font-semibold text-white truncate">{job.role}</h3>
                    {job.fitScore !== null && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${job.fitScore >= 70 ? 'bg-emerald-500/20 text-emerald-300' : job.fitScore >= 40 ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'}`}>
                        {job.fitScore}% fit
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm">{job.company} · {job.location}</p>
                  {job.salary && <p className="text-gray-500 text-xs mt-1">{job.salary}</p>}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {/* Quick status change */}
                  <div className="relative" onClick={e => e.preventDefault()}>
                    <select value={job.status} onChange={e => handleStatusChange(job, e.target.value)}
                      className={`appearance-none text-xs font-medium px-3 py-1.5 rounded-full border cursor-pointer bg-transparent ${STATUS_STYLES[job.status]}`}>
                      {STATUSES.map(s => <option key={s} value={s} className="bg-gray-900 text-white">{s}</option>)}
                    </select>
                  </div>
                  <button onClick={e => handleDelete(job._id, e)}
                    className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-all p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                <span>Applied {new Date(job.appliedDate).toLocaleDateString()}</span>
                {job.jobUrl && <span className="flex items-center gap-1"><ExternalLink className="w-3 h-3" /> Job posting</span>}
                {job.coverLetter && <span className="text-brand-400">✓ Cover letter ready</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
