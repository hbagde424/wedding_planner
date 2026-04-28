import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiSearch, FiUser, FiShield, FiSlash, FiCheck, FiTrash2, FiMail } from 'react-icons/fi';
import Loader from '../../components/common/Loader';

const ROLE_BADGE = { client: 'primary', vendor: 'secondary', admin: 'error' };

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20, ...(search && { search }), ...(role && { role }) };
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.data.users);
      setPagination(res.data.data.pagination);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(); }, [page, search, role]);

  const handleSuspend = async (userId, isSuspended) => {
    try {
      if (isSuspended) {
        await api.put(`/admin/users/${userId}/restore`);
        toast.success('User restored');
      } else {
        const reason = prompt('Reason for suspension:');
        if (!reason) return;
        await api.put(`/admin/users/${userId}/suspend`, { reason });
        toast.success('User suspended');
      }
      loadUsers();
    } catch { toast.error('Action failed'); }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Change role to ${newRole}?`)) return;
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      toast.success('Role updated');
      loadUsers();
    } catch { toast.error('Failed to update role'); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Helmet><title>Manage Users | WedPerfect Admin</title></Helmet>

      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 style={{ fontSize: '1.75rem' }}><FiUser style={{ marginRight: 8 }} />Manage Users</h1>
          <p style={{ color: 'var(--text-muted)' }}>{pagination?.total || 0} total users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', padding: 16 }}>
        <div className="input-icon-wrap" style={{ flex: 1, minWidth: 200 }}>
          <FiSearch className="input-icon" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, phone..." className="form-input input-with-icon" />
        </div>
        <select value={role} onChange={e => setRole(e.target.value)} className="form-input" style={{ width: 160 }}>
          <option value="">All Roles</option>
          <option value="client">Client</option>
          <option value="vendor">Vendor</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {loading ? <Loader /> : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-sm avatar-placeholder" style={{ background: 'var(--gradient-primary)', fontSize: '0.75rem', flexShrink: 0 }}>
                        {user.profileImage ? <img src={user.profileImage} alt="" className="avatar avatar-sm" /> : user.name?.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.name}</div>
                        {user.phone && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.phone}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.875rem' }}>{user.email}</td>
                  <td>
                    <select
                      value={user.role}
                      onChange={e => handleRoleChange(user._id, e.target.value)}
                      className={`badge badge-${ROLE_BADGE[user.role]}`}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
                    >
                      <option value="client">Client</option>
                      <option value="vendor">Vendor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    {user.isSuspended
                      ? <span className="badge badge-error">Suspended</span>
                      : user.isVerified
                        ? <span className="badge badge-success">Active</span>
                        : <span className="badge badge-warning">Unverified</span>
                    }
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="flex gap-1">
                      <button
                        className={`btn btn-sm ${user.isSuspended ? 'btn-secondary' : 'btn-danger'}`}
                        onClick={() => handleSuspend(user._id, user.isSuspended)}
                        style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                      >
                        {user.isSuspended ? <><FiCheck /> Restore</> : <><FiSlash /> Suspend</>}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
          <span style={{ display: 'flex', alignItems: 'center', padding: '0 12px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Page {page} of {pagination.totalPages}
          </span>
          <button className="btn btn-secondary btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
