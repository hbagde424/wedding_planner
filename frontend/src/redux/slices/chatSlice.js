import { createSlice } from '@reduxjs/toolkit';
const chatSlice = createSlice({
  name: 'chat', initialState: { rooms: [], messages: {}, activeRoom: null, unreadCount: 0, loading: false },
  reducers: {
    setRooms: (state, a) => { state.rooms = a.payload; },
    setMessages: (state, a) => { state.messages[a.payload.roomId] = a.payload.messages; },
    addMessage: (state, a) => {
      const { roomId, message } = a.payload;
      if (!state.messages[roomId]) state.messages[roomId] = [];
      state.messages[roomId].push(message);
    },
    setActiveRoom: (state, a) => { state.activeRoom = a.payload; },
    setUnreadCount: (state, a) => { state.unreadCount = a.payload; },
    markRoomRead: (state, a) => {
      const roomId = a.payload;
      if (state.messages[roomId]) {
        state.messages[roomId] = state.messages[roomId].map(m => ({ ...m, isRead: true }));
      }
    },
    setLoading: (state, a) => { state.loading = a.payload; },
  },
});
export const { setRooms, setMessages, addMessage, setActiveRoom, setUnreadCount, markRoomRead, setLoading: setChatLoading } = chatSlice.actions;
export default chatSlice.reducer;
