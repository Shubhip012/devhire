import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import api from '../../api/client';

interface User { _id: string; name: string; email: string; resumeText: string; }
interface AuthState { user: User | null; token: string | null; loading: boolean; error: string | null; }

const initialState: AuthState = {
  user:    null,
  token:   localStorage.getItem('token'),
  loading: false,
  error:   null,
};

export const login = createAsyncThunk('auth/login', async (creds: { email: string; password: string }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', creds);
    localStorage.setItem('token', data.token);
    return data;
  } catch (e: any) { return rejectWithValue(e.response?.data?.message || 'Login failed'); }
});

export const register = createAsyncThunk('auth/register', async (body: { name: string; email: string; password: string }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', body);
    localStorage.setItem('token', data.token);
    return data;
  } catch (e: any) { return rejectWithValue(e.response?.data?.message || 'Registration failed'); }
});

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try { const { data } = await api.get('/auth/me'); return data; }
  catch (e: any) { return rejectWithValue('Session expired'); }
});

export const saveResume = createAsyncThunk('auth/saveResume', async (resumeText: string, { rejectWithValue }) => {
  try { const { data } = await api.patch('/auth/resume', { resumeText }); return data; }
  catch (e: any) { return rejectWithValue(e.response?.data?.message || 'Save failed'); }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null; state.token = null;
      localStorage.removeItem('token');
    },
  },
  extraReducers: b => {
    const handle = (thunk: any) => {
      b.addCase(thunk.pending, s => { s.loading = true; s.error = null; });
      b.addCase(thunk.fulfilled, (s, a: PayloadAction<any>) => {
        s.loading = false;
        if (a.payload.token) s.token = a.payload.token;
        if (a.payload.user)  s.user  = a.payload.user;
      });
      b.addCase(thunk.rejected, (s, a: PayloadAction<any>) => { s.loading = false; s.error = a.payload; });
    };
    handle(login); handle(register); handle(fetchMe); handle(saveResume);
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
