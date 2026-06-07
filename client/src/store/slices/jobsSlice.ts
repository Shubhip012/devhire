import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/client';

export interface Job {
  _id: string; company: string; role: string; location: string;
  jobUrl: string; salary: string; status: string; priority: string;
  jobDescription: string; notes: string; coverLetter: string;
  fitScore: number | null; fitSummary: string;
  matchedSkills: string[]; missingSkills: string[];
  appliedDate: string; createdAt: string;
}

interface JobsState { jobs: Job[]; loading: boolean; error: string | null; stats: any; }

const initialState: JobsState = { jobs: [], loading: false, error: null, stats: null };

export const fetchJobs  = createAsyncThunk('jobs/fetch',  async (params?: any) => (await api.get('/jobs', { params })).data);
export const fetchStats = createAsyncThunk('jobs/stats',  async () => (await api.get('/jobs/stats')).data);
export const createJob  = createAsyncThunk('jobs/create', async (body: Partial<Job>) => (await api.post('/jobs', body)).data);
export const updateJob  = createAsyncThunk('jobs/update', async ({ id, data }: { id: string; data: Partial<Job> }) => (await api.patch(`/jobs/${id}`, data)).data);
export const deleteJob  = createAsyncThunk('jobs/delete', async (id: string) => { await api.delete(`/jobs/${id}`); return id; });

export const analyzefit      = createAsyncThunk('jobs/fit',    async (jobId: string) => (await api.post('/ai/fit', { jobId })).data);
export const generateCoverLetter = createAsyncThunk('jobs/cover', async (jobId: string) => (await api.post('/ai/cover-letter', { jobId })).data);

const jobsSlice = createSlice({
  name: 'jobs', initialState,
  reducers: {},
  extraReducers: b => {
    b.addCase(fetchJobs.pending,  s => { s.loading = true; });
    b.addCase(fetchJobs.fulfilled, (s, a) => { s.loading = false; s.jobs = a.payload.jobs; });
    b.addCase(fetchJobs.rejected,  (s, a) => { s.loading = false; s.error = a.error.message || null; });

    b.addCase(fetchStats.fulfilled, (s, a) => { s.stats = a.payload; });

    b.addCase(createJob.fulfilled, (s, a) => { s.jobs.unshift(a.payload.job); });

    b.addCase(updateJob.fulfilled, (s, a) => {
      const i = s.jobs.findIndex(j => j._id === a.payload.job._id);
      if (i !== -1) s.jobs[i] = a.payload.job;
    });

    b.addCase(deleteJob.fulfilled, (s, a) => { s.jobs = s.jobs.filter(j => j._id !== a.payload); });

    b.addCase(analyzefit.fulfilled, () => {
      // score saved server-side; caller dispatches fetchJobs to sync
    });
  },
});

export default jobsSlice.reducer;
