import { createSlice } from '@reduxjs/toolkit';
const expenseSlice = createSlice({
  name: 'expense', initialState: { expenses: [], summary: null, loading: false, error: null },
  reducers: {
    setExpenses: (state, a) => { state.expenses = a.payload; },
    addExpense: (state, a) => { state.expenses.unshift(a.payload); },
    updateExpense: (state, a) => { const i = state.expenses.findIndex(x => x._id === a.payload._id); if (i !== -1) state.expenses[i] = a.payload; },
    removeExpense: (state, a) => { state.expenses = state.expenses.filter(x => x._id !== a.payload); },
    setSummary: (state, a) => { state.summary = a.payload; },
    setLoading: (state, a) => { state.loading = a.payload; },
  },
});
export const { setExpenses, addExpense, updateExpense, removeExpense, setSummary, setLoading: setExpenseLoading } = expenseSlice.actions;
export default expenseSlice.reducer;
