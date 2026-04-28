import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FiShoppingBag, FiDollarSign, FiStar, FiTrendingUp, FiCalendar, FiCheckCircle, FiClock, FiXCircle } from 'react-icons/fi';
import Loader from '../../components/common/Loader';
import CountUp from 'react-countup';

const VendorDashboard = () => {
  const { user } = useSelector(s => s.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/vendor').then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const { stats, revenueChart = [], recentPayments = [] } = data || {};

  const chartData = revenueChart.map(r => ({
    name: `${r._id?.month}/${r._id?.year?.toString().slice(-2)}`,
    revenue: r.revenue || 0,
    bookings: r.count || 0,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Helmet><title>Vendor Dashboard | WedPerfect</title></Helmet>

      <div>
        <h1 style={{ fontSize: '1.75rem' }}>Welcome back, {user?.name?.split(' ')[0]}! 🎉</h1>
        <p style={{ color: 'var(--text-muted)' }}>Here's how your business is performing</p>
      </div>

      {/* Stats */}
      <div className="grid-4">
        {[
          { label: 'Total Bookings', value: stats?.totalBookings, icon: FiShoppingBag, color: '#3b82f6' },
          { label: 'This Month', value: stats?.monthlyBookings, icon: FiCalendar, color: '#7c3aed' },
          { label: 'Total Earnings', value: stats?.totalEarnings, icon: FiDollarSign, color: '#10b981', prefix: '₹' },
          { label: 'Rating', value: stats?.rating, icon: FiStar, color: '#f59e0b', suffix: '★' },
        ].map(({ label, value, icon: Icon, color, prefix = '', suffix = '' }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: `${color}20` }}>
              <Icon style={{ color, fontSize: '1.3rem' }} />
            </div>
            <div className="stat-value" style={{ color }}>
              {prefix}<CountUp end={parseFloat(value || 0)} duration={2} separator="," decimals={prefix === '₹' ? 0 : suffix === '★' ? 1 : 0} />{suffix}
            </div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Booking Status Summary */}
      <div className="grid-3">
        {[
          { label: 'Pending', value: stats?.pendingBookings, icon: FiClock, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Confirmed', value: stats?.confirmedBookings, icon: FiCheckCircle, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Completed', value: stats?.completedBookings, icon: FiCheckCircle, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, background: bg, borderColor: `${color}30` }}>
            <div style={{ width: 52, height: 52, background: `${color}25`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon style={{ color, fontSize: '1.4rem' }} />
            </div>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color }}>{value || 0}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{label} Bookings</div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      {chartData.length > 0 && (
        <div className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: 20 }}>
            <h3>Revenue Overview</h3>
            <span className="badge badge-success"><FiTrendingUp /> Last 12 months</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="vendorRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={v => `₹${Number(v).toLocaleString()}`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#vendorRevGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Payments */}
      {recentPayments.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Recent Payments</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Amount</th><th>Status</th><th>Gateway</th><th>Date</th></tr>
              </thead>
              <tbody>
                {recentPayments.map(p => (
                  <tr key={p._id}>
                    <td><strong style={{ color: 'var(--success)' }}>₹{p.amount?.toLocaleString()}</strong></td>
                    <td><span className="badge badge-success">{p.status}</span></td>
                    <td><span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{p.gateway}</span></td>
                    <td><span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(p.createdAt).toLocaleDateString()}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorDashboard;
