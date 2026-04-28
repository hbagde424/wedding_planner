import { createSlice } from '@reduxjs/toolkit';
const bookingSlice = createSlice({
  name: 'booking', initialState: { bookings: [], currentBooking: null, loading: false, error: null, pagination: null },
  reducers: {
    setBookings: (state, a) => { state.bookings = a.payload; },
    setCurrentBooking: (state, a) => { state.currentBooking = a.payload; },
    addBooking: (state, a) => { state.bookings.unshift(a.payload); },
    updateBookingStatus: (state, a) => {
      const i = state.bookings.findIndex(x => x._id === a.payload._id);
      if (i !== -1) state.bookings[i] = { ...state.bookings[i], ...a.payload };
    },
    setLoading: (state, a) => { state.loading = a.payload; },
    setPagination: (state, a) => { state.pagination = a.payload; },
  },
});
export const { setBookings, setCurrentBooking, addBooking, updateBookingStatus, setLoading: setBookingLoading, setPagination: setBookingPagination } = bookingSlice.actions;
export default bookingSlice.reducer;
