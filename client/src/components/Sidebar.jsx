import { Link, NavLink } from 'react-router-dom';
import {
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  UserRound,
  X,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { getInitials } from '../utils/format';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: ListTodo },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  return (
    <>
      <div
        className={`sidebar-overlay ${open ? 'is-visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-head">
          <Link to="/dashboard" className="brand" onClick={onClose}>
            <span className="brand-mark" aria-hidden="true">
              <CheckSquare size={19} />
            </span>
            <span className="brand-name">TaskFlow</span>
          </Link>
          <button
            type="button"
            className="icon-button sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="sidebar-label">Workspace</p>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-user">
            <span className="avatar avatar-sm" aria-hidden="true">
              {getInitials(user?.name)}
            </span>
            <div className="sidebar-user-text">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <p className="sidebar-note">Your workspace is private to your account.</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
