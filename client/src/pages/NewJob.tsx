import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks/redux';
import { createJob } from '../store/slices/jobsSlice';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewJob() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    company: '', role: '', location: 'Remote', salary: '',
    jobUrl: '', status: 'applied', priority: 'medium', jobDescription: '', notes: '',
  });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company || !form.role) return toast.error('Company and role are required');
    const res = await dispatch(createJob(form));
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Application added!');
      navigate(`/jobs/${(res.payload as any).job._id}`);
    }
  };

  const inputCls = "w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-brand-500";

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/jobs')} className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-white">Add Application</h1>
      </div>

      <form onSubmit={submit} className="space-y-4 bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs text-gray-400 mb-1 block">Company *</label>
            <input value={form.company} onChange={e => set('company', e.target.value)} className={inputCls} placeholder="Google" required /></div>
          <div><label className="text-xs text-gray-400 mb-1 block">Role *</label>
            <input value={form.role} onChange={e => set('role', e.target.value)} className={inputCls} placeholder="Senior Frontend Developer" required /></div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div><label className="text-xs text-gray-400 mb-1 block">Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)} className={inputCls}>
              {['wishlist','applied','interview','offer','rejected'].map(s => <option key={s} value={s}>{s}</option>)}
            </select></div>
          <div><label className="text-xs text-gray-400 mb-1 block">Priority</label>
            <select value={form.priority} onChange={e => set('priority', e.target.value)} className={inputCls}>
              {['low','medium','high'].map(p => <option key={p} value={p}>{p}</option>)}
            </select></div>
          <div><label className="text-xs text-gray-400 mb-1 block">Salary</label>
            <input value={form.salary} onChange={e => set('salary', e.target.value)} className={inputCls} placeholder="₹80k/mo" /></div>
        </div>
        <div><label className="text-xs text-gray-400 mb-1 block">Location</label>
          <input value={form.location} onChange={e => set('location', e.target.value)} className={inputCls} placeholder="Remote" /></div>
        <div><label className="text-xs text-gray-400 mb-1 block">Job URL</label>
          <input value={form.jobUrl} onChange={e => set('jobUrl', e.target.value)} className={inputCls} placeholder="https://..." /></div>
        <div><label className="text-xs text-gray-400 mb-1 block">Job Description <span className="text-gray-500">(paste for AI analysis)</span></label>
          <textarea value={form.jobDescription} onChange={e => set('jobDescription', e.target.value)} rows={6} className={inputCls} placeholder="Paste the full job description..." /></div>
        <div><label className="text-xs text-gray-400 mb-1 block">Notes</label>
          <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} className={inputCls} placeholder="How you found it, who referred you..." /></div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-medium py-3 rounded-lg transition-colors">
            Add Application
          </button>
          <button type="button" onClick={() => navigate('/jobs')} className="px-6 bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium py-3 rounded-lg transition-colors">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
