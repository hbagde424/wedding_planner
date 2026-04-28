import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchWeddings = createAsyncThunk('wedding/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/weddings', { params });
    return data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const createWedding = createAsyncThunk('wedding/create', async (weddingData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/weddings', weddingData);
    return data.data.wedding;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const fetchWeddingById = createAsyncThunk('wedding/fetchById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/weddings/${id}`);
    return data.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const updateWedding = createAsyncThunk('wedding/update', async ({ id, data: wData }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/weddings/${id}`, wData);
    return data.data.wedding;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const deleteWedding = createAsyncThunk('wedding/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/weddings/${id}`);
    return id;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const weddingSlice = createSlice({
  name: 'wedding',
  initialState: { weddings: [], currentWedding: null, stats: null, loading: false, error: null, pagination: null },
  reducers: {
    setCurrentWedding: (state, action) => { state.currentWedding = action.payload; },
    clearCurrentWedding: (state) => { state.currentWedding = null; state.stats = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWeddings.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchWeddings.fulfilled, (state, action) => {
        state.loading = false; state.weddings = action.payload.weddings; state.pagination = action.payload.pagination;
      })
      .addCase(fetchWeddings.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createWedding.fulfilled, (state, action) => { state.weddings.unshift(action.payload); })
      .addCase(fetchWeddingById.pending, (state) => { state.loading = true; })
      .addCase(fetchWeddingById.fulfilled, (state, action) => {
        state.loading = false; state.currentWedding = action.payload.wedding; state.stats = action.payload.stats;
      })
      .addCase(fetchWeddingById.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(updateWedding.fulfilled, (state, action) => {
        const idx = state.weddings.findIndex(w => w._id === action.payload._id);
        if (idx !== -1) state.weddings[idx] = action.payload;
        if (state.currentWedding?._id === action.payload._id) state.currentWedding = action.payload;
      })
      .addCase(deleteWedding.fulfilled, (state, action) => {
        state.weddings = state.weddings.filter(w => w._id !== action.payload);
      });
  },
});

export const { setCurrentWedding, clearCurrentWedding } = weddingSlice.actions;
export default weddingSlice.reducer;
