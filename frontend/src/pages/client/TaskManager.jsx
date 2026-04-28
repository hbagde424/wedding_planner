import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { setTasks, addTask, updateTask, removeTask } from '../../redux/slices/taskSlice';
import { useForm } from 'react-hook-form';
import { format, isPast } from 'date-fns';
import {
  FiPlus, FiX, FiEdit2, FiTrash2, FiCheckSquare, FiSquare,
  FiCalendar, FiUser, FiFlag, FiFilter
} from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import './TaskManager.css';

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['todo', 'in_progress', 'done'];
const CATEGORIES = ['Venue', 'Catering', 'Photography', 'Attire', 'Decor', 'Invitations', 'Honeymoon', 'Logistics', 'Other'];

const PRIORITY_COLOR = { low: 'info', medium: 'warning', high: 'error' };
const STATUS_COLOR = { todo: 'secondary', in_progress: 'warning', done: 'success' };

const TaskModal = ({ task, weddingId, onClose, onSave }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: task || { priority: 'medium', status: 'todo', category: 'Other' }
  });
  const onSubmit = async (data) => {
    try {
      if (task?._id) {
        const res = await api.put(`/tasks/${task._id}`, data);
        onSave(res.data.data.task, 'update');
        toast.success('Task updated');
      } else {
        const res = await api.post('/tasks', { ...data, weddingId });
        onSave(res.data.data.task, 'add');
        toast.success('Task created');
      }
      onClose();
    } catch (err) { toast.error('Failed to save task'); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{task?._id ? 'Edit Task' : 'Create Task'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label className="form-label">Task Title <span>*</span></label>
            <input {...register('title', { required: true })} className="form-input" placeholder="e.g., Book photographer" />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea {...register('description')} className="form-input" rows={2} placeholder="Details..." />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select {...register('priority')} className="form-input">
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select {...register('status')} className="form-input">
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input {...register('dueDate')} type="date" className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select {...register('category')} className="form-input">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{task?._id ? 'Update' : 'Create Task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const TaskManager = () => {
  const { weddingId } = useParams();
  const dispatch = useDispatch();
  const { items: tasks } = useSelector(s => s.task);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [viewMode, setViewMode] = useState('list'); // list | kanban

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/tasks/wedding/${weddingId}?limit=200`);
        dispatch(setTasks(res.data.data.tasks));
      } catch { toast.error('Failed to load tasks'); }
      finally { setLoading(false); }
    };
    load();
  }, [weddingId, dispatch]);

  const toggleComplete = async (task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      const res = await api.put(`/tasks/${task._id}`, { status: newStatus });
      dispatch(updateTask({ ...task, status: newStatus }));
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete task?')) return;
    try { await api.delete(`/tasks/${id}`); dispatch(removeTask(id)); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  const handleSave = (task, action) => {
    if (action === 'add') dispatch(addTask(task));
    else dispatch(updateTask(task));
  };

  const filtered = tasks.filter(t => {
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchPriority = filterPriority === 'all' || t.priority === filterPriority;
    return matchStatus && matchPriority;
  });

  const done = tasks.filter(t => t.status === 'done').length;
  const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div className="task-manager">
      <Helmet><title>Task Manager | WedPerfect</title></Helmet>

      <div className="tm-header">
        <div>
          <h1><FiCheckSquare /> Task Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>{done}/{tasks.length} tasks completed</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('new')}><FiPlus /> Add Task</button>
      </div>

      {/* Progress */}
      <div className="card tm-progress">
        <div className="flex justify-between items-center" style={{ marginBottom: 8 }}>
          <strong>Overall Progress</strong>
          <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{progress}%</span>
        </div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="tm-status-row">
          {STATUSES.map(s => (
            <span key={s} className={`badge badge-${STATUS_COLOR[s]}`}>
              {tasks.filter(t => t.status === s).length} {s.replace('_', ' ')}
            </span>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="tm-toolbar">
        <div className="flex gap-2 items-center">
          <FiFilter />
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Status:</span>
          {['all', ...STATUSES].map(s => (
            <button key={s} className={`vd-category-pill ${filterStatus === s ? 'active' : ''}`} style={{ fontSize: '0.78rem' }}
              onClick={() => setFilterStatus(s)}>
              {s === 'all' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Priority:</span>
          {['all', ...PRIORITIES].map(p => (
            <button key={p} className={`vd-category-pill ${filterPriority === p ? 'active' : ''}`} style={{ fontSize: '0.78rem' }}
              onClick={() => setFilterPriority(p)}>
              {p === 'all' ? 'All' : p}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      {loading ? <Loader /> : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✅</div>
          <h3>{tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filters'}</h3>
          {tasks.length === 0 && <button className="btn btn-primary" onClick={() => setModal('new')}><FiPlus /> Add First Task</button>}
        </div>
      ) : (
        <div className="task-list-full">
          {filtered.map(task => {
            const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'done';
            return (
              <div key={task._id} className={`task-row ${task.status === 'done' ? 'done' : ''} ${overdue ? 'overdue' : ''}`}>
                <button className="task-row__check" onClick={() => toggleComplete(task)}>
                  {task.status === 'done' ? <FiCheckSquare style={{ color: 'var(--success)', fontSize: '1.2rem' }} /> : <FiSquare style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }} />}
                </button>
                <div className="task-row__priority" style={{
                  background: task.priority === 'high' ? 'var(--error)' : task.priority === 'medium' ? 'var(--warning)' : 'var(--info)'
                }} />
                <div className="task-row__body">
                  <div className="task-row__title">{task.title}</div>
                  {task.description && <div className="task-row__desc">{task.description}</div>}
                  <div className="task-row__meta">
                    {task.category && <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>{task.category}</span>}
                    {task.dueDate && (
                      <span className={`task-row__due ${overdue ? 'overdue' : ''}`}>
                        <FiCalendar size={11} /> {format(new Date(task.dueDate), 'dd MMM yyyy')}
                        {overdue && ' (overdue)'}
                      </span>
                    )}
                    <span className={`badge badge-${STATUS_COLOR[task.status]}`} style={{ fontSize: '0.7rem' }}>{task.status.replace('_', ' ')}</span>
                  </div>
                </div>
                <div className="task-row__actions">
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setModal(task)}><FiEdit2 size={14} /></button>
                  <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--error)' }} onClick={() => handleDelete(task._id)}><FiTrash2 size={14} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && <TaskModal task={modal === 'new' ? null : modal} weddingId={weddingId} onClose={() => setModal(null)} onSave={handleSave} />}
    </div>
  );
};

export default TaskManager;
