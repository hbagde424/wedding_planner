import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FiTrendingUp, FiUsers, FiDollarSign, FiShoppingBag, FiCalendar, FiPlus, FiArrowRight, FiCheckSquare, FiHeart } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { format, formatDistanceToNow } from 'date-fns';
import Loader from '../../components/common/Loader';
import './DashboardHome.css';

const COLORS = ['#e11d48', '#7c3aed', '#f59e0b', '#10b981', '#3b82f6', '#ec4899'];

const StatCard = ({ title, value, icon: Icon, color, change, prefix = '' }) => (
  <div className="stat-card animate-fade">
    <div className="stat-icon" style={{ background: `${color}20` }}>
      <Icon style={{ color, fontSize: '1.3rem' }} />
    </div>
    <div className="stat-value">{prefix}{value?.toLocaleString?.() ?? value}</div>
    <div className="stat-label">{title}</div>
    {change !== undefined && (
      <div className={`stat-change ${change >= 0 ? 'up' : 'down'}`}>
        <FiTrendingUp /> {Math.abs(change)}% from last month
      </div>
    )}
  </div>
);

const ClientDashboard = () => {
  const { user } = useSelector(s => s.auth);
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDash = async () => {
      try {
        const { data } = await api.get('/dashboard/client');
        setDashData(data.data);
      } catch (e) {
      } finally { setLoading(false); }
    };
    fetchDash();
  }, []);

  if (loading) return <Loader />;

  const primaryWedding = dashData?.primaryWedding;
  const stats = dashData?.stats;
  const daysLeft = primaryWedding ? Math.max(0, Math.ceil((new Date(primaryWedding.weddingDate) - new Date()) / (1000 * 60 * 60 * 24))) : null;

  const budgetData = dashData?.expenseBreakdown?.map(e => ({ name: e._id, value: e.total })) || [];

  return (
    <div className="client-dashboard">
      <Helmet><title>Dashboard | WedPerfect</title></Helmet>

      {/* Header */}
      <div className="dash-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            {primaryWedding ? `${daysLeft} days until your wedding 💍` : 'Ready to start planning your perfect wedding?'}
          </p>
        </div>
        <Link to="/client/weddings/new" className="btn btn-primary">
          <FiPlus /> New Wedding
        </Link>
      </div>

      {/* No wedding yet */}
      {!primaryWedding && (
        <div className="card dash-empty animate-fade">
          <div className="dash-empty__inner">
            <span style={{ fontSize: '4rem' }}>💍</span>
            <h2>Start Planning Your Perfect Wedding</h2>
            <p>Create your first wedding to start tracking budget, guests, vendors, and tasks all in one place.</p>
            <Link to="/client/weddings/new" className="btn btn-primary btn-lg">
              <FiPlus /> Create Wedding
            </Link>
          </div>
        </div>
      )}

      {primaryWedding && (
        <>
          {/* Wedding countdown banner */}
          <div className="countdown-banner animate-fade">
            <div className="countdown-banner__left">
              <FiHeart className="countdown-icon" />
              <div>
                <h2>{primaryWedding.title}</h2>
                <p>{format(new Date(primaryWedding.weddingDate), 'EEEE, MMMM do, yyyy')}</p>
              </div>
            </div>
            <div className="countdown-banner__right">
              <div className="countdown-number">
                <span>{daysLeft}</span>
                <p>Days Left</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid-4 dash-stats">
            <StatCard title="Total Guests" value={stats?.guestStats?.reduce((s, g) => s + g.count, 0) || 0} icon={FiUsers} color="#3b82f6" />
            <StatCard title="Budget Used" value={stats?.totalExpenses || 0} prefix="₹" icon={FiDollarSign} color="#f59e0b" />
            <StatCard title="Bookings" value={stats?.recentBookings?.length || 0} icon={FiShoppingBag} color="#10b981" />
            <StatCard title="Tasks Pending" value={stats?.recentTasks?.length || 0} icon={FiCheckSquare} color="#7c3aed" />
          </div>

          {/* Budget progress */}
          <div className="card animate-fade">
            <div className="flex justify-between items-center" style={{ marginBottom: 16 }}>
              <h3>Budget Overview</h3>
              <Link to={`/client/weddings/${primaryWedding._id}/budget`} className="btn btn-ghost btn-sm">
                View Details <FiArrowRight />
              </Link>
            </div>
            <div className="budget-progress-wrap">
              <div className="flex justify-between" style={{ marginBottom: 8 }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  ₹{(stats?.totalExpenses || 0).toLocaleString()} spent
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  ₹{(primaryWedding.budget || 0).toLocaleString()} budget
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.min(100, stats?.budgetUtilization || 0)}%`, background: stats?.budgetUtilization > 90 ? 'var(--error)' : 'var(--gradient-primary)' }} />
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 6 }}>
                {stats?.budgetUtilization || 0}% utilized · ₹{((primaryWedding.budget || 0) - (stats?.totalExpenses || 0)).toLocaleString()} remaining
              </p>
            </div>

            {/* Budget pie */}
            {budgetData.length > 0 && (
              <div style={{ height: 240, marginTop: 20 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={budgetData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {budgetData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Quick actions + tasks */}
          <div className="grid-2 dash-bottom">
            {/* Recent tasks */}
            <div className="card">
              <div className="flex justify-between items-center" style={{ marginBottom: 16 }}>
                <h3>Upcoming Tasks</h3>
                <Link to={`/client/weddings/${primaryWedding._id}/tasks`} className="btn btn-ghost btn-sm">View all <FiArrowRight /></Link>
              </div>
              {stats?.recentTasks?.length === 0 ? (
                <div className="empty-state" style={{ padding: '32px 0' }}>
                  <FiCheckSquare style={{ fontSize: '2rem', color: 'var(--text-muted)' }} />
                  <p>No pending tasks!</p>
                </div>
              ) : (
                <div className="task-list">
                  {(stats?.recentTasks || []).map(task => (
                    <div key={task._id} className="task-item">
                      <div className={`task-priority ${task.priority}`} />
                      <div className="task-info">
                        <p className="task-title">{task.title}</p>
                        <span className="task-due">
                          <FiCalendar /> {task.dueDate ? formatDistanceToNow(new Date(task.dueDate), { addSuffix: true }) : 'No due date'}
                        </span>
                      </div>
                      <span className={`badge badge-${task.priority === 'high' ? 'error' : task.priority === 'medium' ? 'warning' : 'info'}`}>
                        {task.priority}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 style={{ marginBottom: 16 }}>Quick Actions</h3>
              <div className="quick-actions">
                {[
                  { to: `/client/weddings/${primaryWedding._id}/guests`, label: 'Add Guest', icon: FiUsers, color: '#3b82f6' },
                  { to: `/client/weddings/${primaryWedding._id}/budget`, label: 'Add Expense', icon: FiDollarSign, color: '#f59e0b' },
                  { to: `/client/weddings/${primaryWedding._id}/tasks`, label: 'New Task', icon: FiCheckSquare, color: '#7c3aed' },
                  { to: '/client/vendors', label: 'Find Vendor', icon: FiShoppingBag, color: '#10b981' },
                ].map(a => (
                  <Link key={a.to} to={a.to} className="quick-action-card">
                    <div className="quick-action-icon" style={{ background: `${a.color}20` }}>
                      <a.icon style={{ color: a.color, fontSize: '1.3rem' }} />
                    </div>
                    <span>{a.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ClientDashboard;
