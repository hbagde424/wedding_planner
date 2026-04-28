import React, { useState } from 'react';
import { Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { toggleSidebar, setSidebarCollapsed, toggleDarkMode } from '../../redux/slices/uiSlice';
import { logoutUser } from '../../redux/slices/authSlice';
import {
  FiHome, FiHeart, FiUsers, FiCheckSquare, FiDollarSign, FiShoppingBag,
  FiMessageSquare, FiBell, FiSettings, FiLogOut, FiMenu, FiX, FiSun, FiMoon,
  FiBarChart2, FiStar, FiCalendar, FiGrid, FiBookOpen, FiLifeBuoy,
  FiChevronLeft, FiChevronRight, FiUser, FiTrendingUp, FiMapPin
} from 'react-icons/fi';
import './DashboardLayout.css';

const CLIENT_LINKS = [
  { to: '/client', label: 'Dashboard', icon: FiHome, end: true },
  { to: '/client/weddings', label: 'My Weddings', icon: FiHeart },
  { to: '/client/vendors', label: 'Find Vendors', icon: FiMapPin },
  { to: '/client/bookings', label: 'Bookings', icon: FiShoppingBag },
  { to: '/client/wishlist', label: 'Wishlist', icon: FiStar },
  { to: '/client/chat', label: 'Messages', icon: FiMessageSquare },
  { to: '/client/reports', label: 'Reports', icon: FiBarChart2 },
  { to: '/client/settings', label: 'Settings', icon: FiSettings },
];

const VENDOR_LINKS = [
  { to: '/vendor', label: 'Dashboard', icon: FiHome, end: true },
  { to: '/vendor/profile', label: 'My Profile', icon: FiUser },
  { to: '/vendor/bookings', label: 'Bookings', icon: FiShoppingBag },
  { to: '/vendor/availability', label: 'Availability', icon: FiCalendar },
  { to: '/vendor/reviews', label: 'Reviews', icon: FiStar },
  { to: '/vendor/earnings', label: 'Earnings', icon: FiDollarSign },
  { to: '/vendor/analytics', label: 'Analytics', icon: FiTrendingUp },
  { to: '/vendor/chat', label: 'Messages', icon: FiMessageSquare },
  { to: '/vendor/settings', label: 'Settings', icon: FiSettings },
];

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: FiHome, end: true },
  { to: '/admin/users', label: 'Users', icon: FiUsers },
  { to: '/admin/vendors', label: 'All Vendors', icon: FiGrid },
  { to: '/admin/vendors/approval', label: 'Approvals', icon: FiCheckSquare },
  { to: '/admin/bookings', label: 'Bookings', icon: FiShoppingBag },
  { to: '/admin/payments', label: 'Payments', icon: FiDollarSign },
  { to: '/admin/analytics', label: 'Analytics', icon: FiBarChart2 },
  { to: '/admin/blog', label: 'Blog', icon: FiBookOpen },
  { to: '/admin/support', label: 'Support', icon: FiLifeBuoy },
  { to: '/admin/settings', label: 'Settings', icon: FiSettings },
];

const DashboardLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector(s => s.auth);
  const { darkMode, sidebarOpen, sidebarCollapsed } = useSelector(s => s.ui);
  const { unreadCount: notifCount } = useSelector(s => s.notification);
  const { unreadCount: chatCount } = useSelector(s => s.chat);
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = user?.role === 'admin' ? ADMIN_LINKS : user?.role === 'vendor' ? VENDOR_LINKS : CLIENT_LINKS;

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const isActive = (to, end) => end ? location.pathname === to : location.pathname.startsWith(to);
  const collapsed = sidebarCollapsed;

  return (
    <div className="dashboard-layout">
      {/* Mobile overlay */}
      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar__header">
          {!collapsed && (
            <Link to="/" className="sidebar__logo">
              <FiHeart className="logo-icon" />
              <span>Wed<span className="gradient-text">Perfect</span></span>
            </Link>
          )}
          <button className="btn btn-ghost btn-icon sidebar__collapse-btn" onClick={() => dispatch(setSidebarCollapsed(!collapsed))}>
            {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>
        </div>

        {/* User Info */}
        {!collapsed && (
          <div className="sidebar__user">
            <div className="avatar avatar-md avatar-placeholder" style={{ background: 'var(--gradient-primary)' }}>
              {user?.profileImage
                ? <img src={user.profileImage} alt={user.name} className="avatar avatar-md" />
                : user?.name?.charAt(0).toUpperCase()
              }
            </div>
            <div className="sidebar__user-info">
              <p className="sidebar__user-name">{user?.name}</p>
              <span className={`badge badge-${user?.role === 'admin' ? 'error' : user?.role === 'vendor' ? 'secondary' : 'primary'}`}>
                {user?.role}
              </span>
            </div>
          </div>
        )}

        <nav className="sidebar__nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <Link key={to} to={to} className={`sidebar__link ${isActive(to, end) ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              <Icon className="sidebar__link-icon" />
              {!collapsed && <span>{label}</span>}
              {label === 'Messages' && chatCount > 0 && <span className="sidebar__badge">{chatCount}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button className="sidebar__link" onClick={handleLogout}>
            <FiLogOut className="sidebar__link-icon" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className={`main-content ${collapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Topbar */}
        <header className="topbar">
          <button className="btn btn-ghost btn-icon topbar__hamburger" onClick={() => setMobileOpen(!mobileOpen)}>
            <FiMenu />
          </button>

          <div className="topbar__search">
            <input type="text" placeholder="Search anything..." className="topbar__search-input" />
          </div>

          <div className="topbar__actions">
            <button className="btn btn-ghost btn-icon" onClick={() => dispatch(toggleDarkMode())}>
              {darkMode ? <FiSun /> : <FiMoon />}
            </button>
            <Link to={`/${user?.role}/chat`} className="btn btn-ghost btn-icon topbar__icon-btn">
              <FiMessageSquare />
              {chatCount > 0 && <span className="topbar__badge">{chatCount}</span>}
            </Link>
            <div className="topbar__icon-btn-wrap">
              <button className="btn btn-ghost btn-icon topbar__icon-btn">
                <FiBell />
                {notifCount > 0 && <span className="topbar__badge">{notifCount > 99 ? '99+' : notifCount}</span>}
              </button>
            </div>
            <div className="topbar__avatar">
              <div className="avatar avatar-sm avatar-placeholder" style={{ background: 'var(--gradient-primary)', fontSize: '0.8rem' }}>
                {user?.profileImage ? <img src={user.profileImage} alt="" className="avatar avatar-sm" /> : user?.name?.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
