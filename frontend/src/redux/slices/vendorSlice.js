import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchVendors = createAsyncThunk('vendor/fetchAll', async (params, { rejectWithValue }) => {
  try { const { data } = await api.get('/vendors', { params }); return data.data; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const fetchVendorById = createAsyncThunk('vendor/fetchById', async (id, { rejectWithValue }) => {
  try { const { data } = await api.get(`/vendors/public/${id}`); return data.data; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const fetchMyVendorProfile = createAsyncThunk('vendor/fetchMe', async (_, { rejectWithValue }) => {
  try { const { data } = await api.get('/vendors/me'); return data.data.vendor; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const vendorSlice = createSlice({
  name: 'vendor',
  initialState: { vendors: [], selectedVendor: null, myProfile: null, pagination: null, loading: false, error: null, filters: {} },
  reducers: {
    setFilters: (state, action) => { state.filters = action.payload; },
    clearSelectedVendor: (state) => { state.selectedVendor = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendors.pending, (state) => { state.loading = true; })
      .addCase(fetchVendors.fulfilled, (state, action) => {
        state.loading = false; state.vendors = action.payload.vendors; state.pagination = action.payload.pagination;
      })
      .addCase(fetchVendors.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchVendorById.fulfilled, (state, action) => { state.selectedVendor = action.payload; })
      .addCase(fetchMyVendorProfile.fulfilled, (state, action) => { state.myProfile = action.payload; });
  },
});

export const { setFilters, clearSelectedVendor } = vendorSlice.actions;
export default vendorSlice.reducer;
