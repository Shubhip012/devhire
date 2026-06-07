import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchJobs, updateJob, deleteJob, analyzefit, generateCoverLetter } from '../store/slices/jobsSlice';
import { ArrowLeft, Sparkles, FileText, Trash2, ExternalLink, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';

const STATUSES  = ['wishlist','applied','interview','offer','rejected'];
const PRIORITIES= ['low','medium','high'];

export default function JobDetail() {
  const { id }    = useParams<{ id: string }>();
  const dispatch  = useAppDispatch();
  const navigate  = useNavigate();
  const { jobs }  = useAppSelector(s => s.jobs);

  const [form, setForm]   = useState<any>({});
  const [dirty, setDirty] = useState(false);
  const [aiLoading, setAiLoading] = useState<'fit' | 'cover' | null>(null);
  const [fitResult, setFitResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'ai' | 'cover'>('details');

  useEffect(() => {
    const found = jobs.find(j => j._id === id);
    if (found) { setForm(found); }
    else {
      api.get(`/jobs/${id}`).then(r => { setForm(r.data.job); }).catch(() => navigate('/jobs'));
    }
  }, [id, jobs]);

  const set = (k: string, v: any) => { setForm((f: any) => ({ ...f, [k]: v })); setDirty(true); };

  const save = async () => {
    await dispatch(updateJob({ id: id!, data: form }));
    toast.success('Saved'); setDirty(false);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this application?')) return;
    await dispatch(deleteJob(id!));
    toast.success('Deleted'); navigate('/jobs');
  };

  const handleFit = async () => {
    if (!form.jobDescription) return toast.error('Add a job description first');
    setAiLoading('fit');
    try {
      const res = await dispatch(analyzefit(id!));
      setFitResult(res.payload);
      await dispatch(updateJob({ id: id!, data: {} })); // trigger re-fetch
      await dispatch(fetchJobs(undefined));
      toast.success('Analysis complete!');
      setActiveTab('ai');
    } catch { toast.error('Analysis failed'); }
    finally { setAiLoading(null); }
  };

  const handleCover = async () => {
    setAiLoading('cover');
    try {
      const res = await dispatch(generateCoverLetter(id!));
      setForm((f: any) => ({ ...f, coverLetter: (res.payload as any).coverLetter }));
      await dispatch(fetchJobs(undefined));
      toast.success('Cover letter generated!');
      setActiveTab('cover');
    } catch { toast.error('Generation failed'); }
    finally { setAiLoading(null); }
  };

  if (!form._id) return <div className="p-8 text-gray-400">Loading...</div>;

  const inputCls = "w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-brand-500";

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/jobs')} className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-white">{form.role}</h1>
          <p className="text-gray-400 text-sm">{form.company} · {form.location}</p>
        </div>
        <div className="flex items-center gap-2">
          {form.fitScore !== null && (
            <span className={`text-sm px-3 py-1 rounded-full font-medium ${form.fitScore >= 70 ? 'bg-emerald-500/20 text-emerald-300' : form.fitScore >= 40 ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'}`}>
              {form.fitScore}% fit
            </span>
          )}
          <button onClick={handleDelete} className="text-gray-500 hover:text-red-400 p-2 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
          {dirty && (
            <button onClick={save} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors">
              <Save className="w-4 h-4" /> Save
            </button>
          )}
        </div>
      </div>

      {/* AI Action Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button onClick={handleFit} disabled={!!aiLoading}
          className="bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
          <Sparkles className="w-4 h-4" />
          {aiLoading === 'fit' ? 'Analyzing...' : 'Analyze Fit'}
        </button>
        <button onClick={handleCover} disabled={!!aiLoading}
          className="bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
          <FileText className="w-4 h-4" />
          {aiLoading === 'cover' ? 'Generating...' : 'Generate Cover Letter'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900 rounded-xl p-1 mb-6 border border-gray-800">
        {[['details','Details'],['ai','AI Analysis'],['cover','Cover Letter']].map(([t, l]) => (
          <button key={t} onClick={() => setActiveTab(t as any)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === t ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Details Tab */}
      {activeTab === 'details' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-xs text-gray-400 mb-1 block">Company</label>
              <input value={form.company || ''} onChange={e => set('company', e.target.value)} className={inputCls} /></div>
            <div><label className="text-xs text-gray-400 mb-1 block">Role</label>
              <input value={form.role || ''} onChange={e => set('role', e.target.value)} className={inputCls} /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="text-xs text-gray-400 mb-1 block">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className={inputCls}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select></div>
            <div><label className="text-xs text-gray-400 mb-1 block">Priority</label>
              <select value={form.priority} onChange={e => set('priority', e.target.value)} className={inputCls}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select></div>
            <div><label className="text-xs text-gray-400 mb-1 block">Salary</label>
              <input value={form.salary || ''} onChange={e => set('salary', e.target.value)} placeholder="e.g. ₹80k/mo" className={inputCls} /></div>
          </div>
          <div><label className="text-xs text-gray-400 mb-1 block">Job URL</label>
            <div className="flex gap-2">
              <input value={form.jobUrl || ''} onChange={e => set('jobUrl', e.target.value)} placeholder="https://..." className={`${inputCls} flex-1`} />
              {form.jobUrl && <a href={form.jobUrl} target="_blank" rel="noreferrer" className="bg-gray-800 border border-gray-700 px-3 rounded-lg flex items-center text-gray-400 hover:text-white transition-colors"><ExternalLink className="w-4 h-4" /></a>}
            </div></div>
          <div><label className="text-xs text-gray-400 mb-1 block">Job Description <span className="text-gray-500">(used for AI analysis)</span></label>
            <textarea value={form.jobDescription || ''} onChange={e => set('jobDescription', e.target.value)} rows={8} placeholder="Paste the full job description here..." className={inputCls} /></div>
          <div><label className="text-xs text-gray-400 mb-1 block">Personal Notes</label>
            <textarea value={form.notes || ''} onChange={e => set('notes', e.target.value)} rows={4} placeholder="Recruiter name, next steps, impressions..." className={inputCls} /></div>
        </div>
      )}

      {/* AI Analysis Tab */}
      {activeTab === 'ai' && (
        <div className="space-y-4">
          {!form.fitScore && !fitResult ? (
            <div className="text-center py-12 text-gray-400">
              <Sparkles className="w-10 h-10 mx-auto mb-3 text-gray-600" />
              <p>No analysis yet.</p>
              <p className="text-sm mt-1">Add a job description and click "Analyze Fit" above.</p>
            </div>
          ) : (
            <>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400 text-sm">Fit Score</span>
                  <span className={`text-3xl font-bold ${form.fitScore >= 70 ? 'text-emerald-400' : form.fitScore >= 40 ? 'text-amber-400' : 'text-red-400'}`}>{form.fitScore}%</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div className={`h-2 rounded-full ${form.fitScore >= 70 ? 'bg-emerald-500' : form.fitScore >= 40 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${form.fitScore}%` }} />
                </div>
                {form.fitSummary && <p className="text-gray-300 text-sm mt-3">{form.fitSummary}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                  <h3 className="text-emerald-400 font-medium text-sm mb-3">✓ Matched Skills</h3>
                  <ul className="space-y-1">{(form.matchedSkills || []).map((s: string) => <li key={s} className="text-gray-300 text-sm">• {s}</li>)}</ul>
                </div>
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                  <h3 className="text-red-400 font-medium text-sm mb-3">✗ Gaps</h3>
                  <ul className="space-y-1">{(form.missingSkills || []).map((s: string) => <li key={s} className="text-gray-300 text-sm">• {s}</li>)}</ul>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Cover Letter Tab */}
      {activeTab === 'cover' && (
        <div>
          {!form.coverLetter ? (
            <div className="text-center py-12 text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-3 text-gray-600" />
              <p>No cover letter yet.</p>
              <p className="text-sm mt-1">Click "Generate Cover Letter" above.</p>
            </div>
          ) : (
            <div>
              <textarea value={form.coverLetter} onChange={e => set('coverLetter', e.target.value)} rows={18}
                className="w-full bg-gray-900 border border-gray-700 rounded-xl p-5 text-gray-200 text-sm leading-relaxed focus:outline-none focus:border-brand-500" />
              <button onClick={() => { navigator.clipboard.writeText(form.coverLetter); toast.success('Copied!'); }}
                className="mt-3 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                Copy to clipboard
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
