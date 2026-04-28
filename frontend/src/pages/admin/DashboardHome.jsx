import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { FiUsers, FiShoppingBag, FiDollarSign, FiGrid, FiTrendingUp, FiCheck, FiClock, FiAlertCircle, FiArrowRight } from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import CountUp from 'react-countup';

const COLORS = ['#e11d48', '#7c3aed', '#3b82f6', '#10b981', '#f59e0b'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin').then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const { stats, revenueChart = [], userGrowth = [] } = data || {};

  const revenueFormatted = revenueChart.map(r => ({
    name: `${r._id?.month}/${r._id?.year?.toString().slice(-2)}`,
    revenue: r.revenue || 0,
  }));

  const userFormatted = userGrowth.map(u => ({
    name: `${u._id?.month}/${u._id?.year?.toString().slice(-2)}`,
    users: u.count || 0,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Helmet><title>Admin Dashboard | WedPerfect</title></Helmet>

      <div>
        <h1 style={{ fontSize: '1.75rem' }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Platform overview and management</p>
      </div>

      {/* Stat Cards */}
      <div className="grid-4">
        {[
          { label: 'Total Users', value: stats?.totalUsers, icon: FiUsers, color: '#3b82f6', link: '/admin/users' },
          { label: 'Vendors', value: stats?.totalVendors, icon: FiGrid, color: '#7c3aed', link: '/admin/vendors' },
          { label: 'Total Bookings', value: stats?.totalBookings, icon: FiShoppingBag, color: '#10b981', link: '/admin/bookings' },
          { label: 'Monthly Revenue', value: stats?.monthlyRevenue, icon: FiDollarSign, color: '#f59e0b', prefix: '₹', link: '/admin/payments' },
        ].map(({ label, value, icon: Icon, color, link, prefix = '' }) => (
          <Link to={link} key={label} className="stat-card" style={{ textDecoration: 'none' }}>
            <div className="stat-icon" style={{ background: `${color}20` }}>
              <Icon style={{ color, fontSize: '1.3rem' }} />
            </div>
            <div className="stat-value">{prefix}<CountUp end={value || 0} duration={2} separator="," /></div>
            <div className="stat-label">{label}</div>
          </Link>
        ))}
      </div>

      {/* Alerts */}
      <div className="grid-2">
        <Link to="/admin/vendors/approval" className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, textDecoration: 'none', background: 'rgba(245,158,11,0.08)', borderColor: 'rgba(245,158,11,0.3)' }}>
          <div style={{ width: 48, height: 48, background: 'rgba(245,158,11,0.2)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FiClock style={{ color: '#f59e0b', fontSize: '1.3rem' }} />
          </div>
          <div style={{ flex: 1 }}>
            <strong>{stats?.pendingVendors || 0} Vendors Pending Approval</strong>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Review and approve vendor applications</p>
          </div>
          <FiArrowRight />
        </Link>
        <Link to="/admin/support" className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, textDecoration: 'none', background: 'rgba(239,68,68,0.06)', borderColor: 'rgba(239,68,68,0.2)' }}>
          <div style={{ width: 48, height: 48, background: 'rgba(239,68,68,0.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FiAlertCircle style={{ color: '#ef4444', fontSize: '1.3rem' }} />
          </div>
          <div style={{ flex: 1 }}>
            <strong>{stats?.openTickets || 0} Open Support Tickets</strong>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Respond to user issues and inquiries</p>
          </div>
          <FiArrowRight />
        </Link>
      </div>

      {/* Charts */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>Revenue (Monthly)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueFormatted}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e11d48" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={v => `₹${v.toLocaleString()}`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Area type="monotone" dataKey="revenue" stroke="#e11d48" fill="url(#revenueGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 20 }}>User Registrations</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={userFormatted}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Bar dataKey="users" fill="#7c3aed" radius={[4, 4, 0, 0]}>
                {userFormatted.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Links */}
      <div className="card">
        <h3 style={{ marginBottom: 16 }}>Quick Management</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
          {[
            { to: '/admin/users', label: 'Manage Users', icon: '👥' },
            { to: '/admin/vendors', label: 'All Vendors', icon: '🏢' },
            { to: '/admin/vendors/approval', label: 'Vendor Approvals', icon: '✅' },
            { to: '/admin/bookings', label: 'All Bookings', icon: '📅' },
            { to: '/admin/payments', label: 'Payments', icon: '💰' },
            { to: '/admin/blog', label: 'Blog Posts', icon: '📝' },
            { to: '/admin/analytics', label: 'Analytics', icon: '📊' },
            { to: '/admin/support', label: 'Support', icon: '🎧' },
          ].map(({ to, label, icon }) => (
            <Link key={to} to={to} className="quick-action-card">
              <span style={{ fontSize: '1.5rem' }}>{icon}</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
