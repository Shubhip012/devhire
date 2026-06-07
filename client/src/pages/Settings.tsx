import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { saveResume } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import { Save, Info } from 'lucide-react';

export default function Settings() {
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector(s => s.auth);
  const [resumeText, setResumeText] = useState(user?.resumeText || '');

  const save = async () => {
    const res = await dispatch(saveResume(resumeText));
    if (res.meta.requestStatus === 'fulfilled') toast.success('Resume saved!');
    else toast.error('Failed to save');
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-2">Settings</h1>
      <p className="text-gray-400 mb-8">Configure your profile for AI-powered features.</p>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
          <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-blue-200 text-sm">Paste your resume text here. DevHire uses it to calculate your fit score and generate personalised cover letters for each job.</p>
        </div>

        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm text-gray-300 font-medium">Your Resume (plain text)</label>
          <span className="text-xs text-gray-500">{resumeText.length} chars</span>
        </div>
        <textarea
          value={resumeText}
          onChange={e => setResumeText(e.target.value)}
          rows={20}
          placeholder="Paste your full resume here — skills, experience, projects, education..."
          className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-gray-200 text-sm leading-relaxed placeholder-gray-600 focus:outline-none focus:border-brand-500 mb-4"
        />
        <button onClick={save} disabled={loading}
          className="bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg flex items-center gap-2 transition-colors">
          <Save className="w-4 h-4" />
          {loading ? 'Saving...' : 'Save Resume'}
        </button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mt-4">
        <h2 className="text-white font-semibold mb-4">Account</h2>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Name</span>
            <span className="text-white">{user?.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Email</span>
            <span className="text-white">{user?.email}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
