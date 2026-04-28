import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    darkMode: localStorage.getItem('darkMode') !== 'false',
    sidebarOpen: true,
    sidebarCollapsed: false,
    globalLoading: false,
    language: localStorage.getItem('language') || 'en',
  },
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
    },
    setDarkMode: (state, action) => {
      state.darkMode = action.payload;
      localStorage.setItem('darkMode', action.payload);
    },
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarCollapsed: (state, action) => { state.sidebarCollapsed = action.payload; },
    setGlobalLoading: (state, action) => { state.globalLoading = action.payload; },
    setLanguage: (state, action) => {
      state.language = action.payload;
      localStorage.setItem('language', action.payload);
    },
  },
});

export const { toggleDarkMode, setDarkMode, toggleSidebar, setSidebarCollapsed, setGlobalLoading, setLanguage } = uiSlice.actions;
export default uiSlice.reducer;
