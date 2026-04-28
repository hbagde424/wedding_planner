import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { setExpenses, addExpense, updateExpense, removeExpense, setSummary } from '../../redux/slices/expenseSlice';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { useForm } from 'react-hook-form';
import { FiPlus, FiX, FiEdit2, FiTrash2, FiDollarSign, FiTrendingUp, FiAlertCircle } from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import './BudgetTracker.css';

const CATEGORIES = ['Venue', 'Catering', 'Photography', 'Videography', 'Decoration', 'Makeup & Hair', 'Outfits', 'Jewelry', 'Music & DJ', 'Transportation', 'Invitation', 'Mehendi', 'Accommodation', 'Other'];
const COLORS = ['#e11d48','#7c3aed','#3b82f6','#10b981','#f59e0b','#ec4899','#8b5cf6','#14b8a6','#f97316','#06b6d4','#84cc16','#d97706','#6366f1','#94a3b8'];

const ExpenseModal = ({ expense, weddingId, onClose, onSave }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: expense || { paidStatus: 'unpaid', date: new Date().toISOString().split('T')[0] } });
  const onSubmit = async (data) => {
    try {
      if (expense?._id) {
        const res = await api.put(`/expenses/${expense._id}`, { ...data, amount: Number(data.amount) });
        onSave(res.data.data.expense, 'update');
        toast.success('Expense updated');
      } else {
        const res = await api.post('/expenses', { ...data, amount: Number(data.amount), weddingId });
        onSave(res.data.data.expense, 'add');
        toast.success('Expense added');
      }
      onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{expense?._id ? 'Edit Expense' : 'Add Expense'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label className="form-label">Description <span>*</span></label>
            <input {...register('description', { required: true })} className="form-input" placeholder="e.g., Palace Hotel advance" />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Amount (₹) <span>*</span></label>
              <input {...register('amount', { required: true, min: 0 })} type="number" className="form-input" placeholder="50000" />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select {...register('category')} className="form-input">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input {...register('date')} type="date" className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Status</label>
              <select {...register('paidStatus')} className="form-input">
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Vendor/Payee</label>
            <input {...register('vendor')} className="form-input" placeholder="Vendor name" />
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea {...register('notes')} className="form-input" rows={2} placeholder="Additional notes..." />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{expense?._id ? 'Update' : 'Add Expense'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const BudgetTracker = () => {
  const { weddingId } = useParams();
  const dispatch = useDispatch();
  const { expenses, summary } = useSelector(s => s.expense);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filterCat, setFilterCat] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const [expRes, sumRes] = await Promise.all([
          api.get(`/expenses/wedding/${weddingId}?limit=100`),
          api.get(`/expenses/wedding/${weddingId}/summary`),
        ]);
        dispatch(setExpenses(expRes.data.data.expenses));
        dispatch(setSummary(sumRes.data.data));
      } catch { toast.error('Failed to load expenses'); }
      finally { setLoading(false); }
    };
    load();
  }, [weddingId, dispatch]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try { await api.delete(`/expenses/${id}`); dispatch(removeExpense(id)); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  const handleSave = (expense, action) => {
    if (action === 'add') dispatch(addExpense(expense));
    else dispatch(updateExpense(expense));
  };

  const totalSpent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const budget = summary?.totalBudget || 0;
  const remaining = budget - totalSpent;
  const pct = budget ? Math.min(100, Math.round((totalSpent / budget) * 100)) : 0;

  const pieData = CATEGORIES.map((cat, i) => {
    const total = expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
    return { name: cat, value: total, color: COLORS[i] };
  }).filter(d => d.value > 0);

  const filtered = filterCat === 'All' ? expenses : expenses.filter(e => e.category === filterCat);

  const PAID_STATUS = { paid: 'success', partial: 'warning', unpaid: 'error' };

  return (
    <div className="budget-tracker">
      <Helmet><title>Budget Tracker | WedPerfect</title></Helmet>

      <div className="bt-header">
        <div><h1><FiDollarSign /> Budget Tracker</h1><p style={{ color: 'var(--text-muted)' }}>Track every expense</p></div>
        <button className="btn btn-primary" onClick={() => setModal('new')}><FiPlus /> Add Expense</button>
      </div>

      {loading ? <Loader /> : (
        <>
          {/* Budget Overview */}
          <div className="bt-overview card">
            <div className="bt-overview__numbers">
              <div className="bt-num">
                <span className="bt-num-label">Total Budget</span>
                <span className="bt-num-value">₹{budget.toLocaleString()}</span>
              </div>
              <div className="bt-num">
                <span className="bt-num-label">Spent</span>
                <span className="bt-num-value text-primary">₹{totalSpent.toLocaleString()}</span>
              </div>
              <div className="bt-num">
                <span className="bt-num-label">Remaining</span>
                <span className={`bt-num-value ${remaining < 0 ? 'text-error' : 'text-success'}`}>
                  {remaining < 0 ? '-' : ''}₹{Math.abs(remaining).toLocaleString()}
                </span>
              </div>
              <div className="bt-num">
                <span className="bt-num-label">Utilized</span>
                <span className={`bt-num-value ${pct > 90 ? 'text-error' : ''}`}>{pct}%</span>
              </div>
            </div>
            <div className="progress-bar" style={{ height: 12, marginTop: 16 }}>
              <div className="progress-fill" style={{
                width: `${pct}%`,
                background: pct > 90 ? 'var(--error)' : pct > 70 ? 'var(--warning)' : 'var(--gradient-primary)'
              }} />
            </div>
            {remaining < 0 && (
              <div className="bt-alert">
                <FiAlertCircle /> You're ₹{Math.abs(remaining).toLocaleString()} over budget!
              </div>
            )}
          </div>

          {/* Charts */}
          {pieData.length > 0 && (
            <div className="grid-2">
              <div className="card">
                <h3 style={{ marginBottom: 16 }}>Expense Breakdown</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent }) => percent > 0.05 ? `${name} ${(percent * 100).toFixed(0)}%` : ''}>
                      {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip formatter={v => `₹${v.toLocaleString()}`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <h3 style={{ marginBottom: 16 }}>Category Totals</h3>
                <div className="bt-category-list">
                  {pieData.sort((a, b) => b.value - a.value).slice(0, 6).map(({ name, value, color }) => (
                    <div key={name} className="bt-category-row">
                      <div className="flex items-center gap-2">
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
                        <span style={{ fontSize: '0.875rem' }}>{name}</span>
                      </div>
                      <strong style={{ color, fontSize: '0.9rem' }}>₹{value.toLocaleString()}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Category filter + table */}
          <div className="card">
            <div className="flex justify-between items-center" style={{ marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
              <h3>All Expenses ({filtered.length})</h3>
              <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                {['All', ...CATEGORIES.filter(c => expenses.some(e => e.category === c))].slice(0, 8).map(cat => (
                  <button key={cat} className={`vd-category-pill ${filterCat === cat ? 'active' : ''}`} style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                    onClick={() => setFilterCat(cat)}>{cat}</button>
                ))}
              </div>
            </div>
            {filtered.length === 0 ? (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <div className="empty-state-icon">💰</div>
                <h3>No expenses yet</h3>
                <button className="btn btn-primary" onClick={() => setModal('new')}><FiPlus /> Add First Expense</button>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Description</th><th>Category</th><th>Amount</th><th>Vendor</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filtered.map(exp => (
                      <tr key={exp._id}>
                        <td><strong style={{ fontSize: '0.9rem' }}>{exp.description}</strong>{exp.notes && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{exp.notes}</div>}</td>
                        <td><span className="badge badge-secondary" style={{ fontSize: '0.72rem' }}>{exp.category}</span></td>
                        <td><strong style={{ color: 'var(--primary)' }}>₹{exp.amount?.toLocaleString()}</strong></td>
                        <td style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{exp.vendor || '—'}</td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{exp.date ? new Date(exp.date).toLocaleDateString() : '—'}</td>
                        <td><span className={`badge badge-${PAID_STATUS[exp.paidStatus]}`}>{exp.paidStatus}</span></td>
                        <td>
                          <div className="flex gap-1">
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setModal(exp)}><FiEdit2 size={14} /></button>
                            <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--error)' }} onClick={() => handleDelete(exp._id)}><FiTrash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {modal && <ExpenseModal expense={modal === 'new' ? null : modal} weddingId={weddingId} onClose={() => setModal(null)} onSave={handleSave} />}
    </div>
  );
};

export default BudgetTracker;
