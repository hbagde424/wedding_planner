import { createSlice } from '@reduxjs/toolkit';
const notificationSlice = createSlice({
  name: 'notification', initialState: { notifications: [], unreadCount: 0, loading: false },
  reducers: {
    setNotifications: (state, a) => { state.notifications = a.payload; },
    addNotification: (state, a) => { state.notifications.unshift(a.payload); state.unreadCount++; },
    setUnreadCount: (state, a) => { state.unreadCount = a.payload; },
    markRead: (state, a) => {
      const n = state.notifications.find(x => x._id === a.payload);
      if (n && !n.isRead) { n.isRead = true; state.unreadCount = Math.max(0, state.unreadCount - 1); }
    },
    markAllRead: (state) => {
      state.notifications = state.notifications.map(n => ({ ...n, isRead: true }));
      state.unreadCount = 0;
    },
    removeNotification: (state, a) => { state.notifications = state.notifications.filter(n => n._id !== a.payload); },
    setLoading: (state, a) => { state.loading = a.payload; },
  },
});
export const { setNotifications, addNotification, setUnreadCount, markRead, markAllRead, removeNotification, setLoading: setNotifLoading } = notificationSlice.actions;
export default notificationSlice.reducer;
