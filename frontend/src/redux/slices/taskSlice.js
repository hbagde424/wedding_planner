import { createSlice } from '@reduxjs/toolkit';
const makeSlice = (name) => createSlice({
  name, initialState: { items: [], loading: false, error: null, pagination: null },
  reducers: {
    setItems: (state, a) => { state.items = a.payload; },
    addItem: (state, a) => { state.items.unshift(a.payload); },
    updateItem: (state, a) => { const i = state.items.findIndex(x => x._id === a.payload._id); if (i !== -1) state.items[i] = a.payload; },
    removeItem: (state, a) => { state.items = state.items.filter(x => x._id !== a.payload); },
    setLoading: (state, a) => { state.loading = a.payload; },
    setError: (state, a) => { state.error = a.payload; },
    setPagination: (state, a) => { state.pagination = a.payload; },
  },
});

export const taskSliceObj = makeSlice('task');
export const { setItems: setTasks, addItem: addTask, updateItem: updateTask, removeItem: removeTask, setLoading: setTaskLoading, setPagination: setTaskPagination } = taskSliceObj.actions;
export default taskSliceObj.reducer;
