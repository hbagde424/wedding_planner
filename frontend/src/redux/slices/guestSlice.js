import { createSlice } from '@reduxjs/toolkit';
const guestSlice = createSlice({
  name: 'guest',
  initialState: { guests: [], loading: false, error: null, pagination: null, rsvpSummary: {} },
  reducers: {
    setGuests: (state, a) => { state.guests = a.payload; },
    addGuest: (state, a) => { state.guests.unshift(a.payload); },
    updateGuest: (state, a) => { const i = state.guests.findIndex(x => x._id === a.payload._id); if (i !== -1) state.guests[i] = a.payload; },
    removeGuest: (state, a) => { state.guests = state.guests.filter(x => x._id !== a.payload); },
    setLoading: (state, a) => { state.loading = a.payload; },
    setPagination: (state, a) => { state.pagination = a.payload; },
    setRsvpSummary: (state, a) => { state.rsvpSummary = a.payload; },
  },
});
export const { setGuests, addGuest, updateGuest, removeGuest, setLoading: setGuestLoading, setPagination: setGuestPagination, setRsvpSummary } = guestSlice.actions;
export default guestSlice.reducer;
