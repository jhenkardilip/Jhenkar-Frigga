import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { getInitials } from '../utils/format';

const PAGE_META = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your projects and tasks' },
  '/projects': { title: 'Projects', subtitle: 'Plan, track and manage your projects' },
  '/tasks': { title: 'Tasks', subtitle: 'Organise, filter and complete your work' },
  '/profile': { title: 'Profile', subtitle: 'Manage your account and preferences' },
};

function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const toast = useToast();
  const meta = PAGE_META[pathname] || {
    title: 'TaskFlow',
    subtitle: 'Project and task management',
  };

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out.');
    navigate('/login', { replace: true });
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-button menu-button"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1>{meta.title}</h1>
          <p>{meta.subtitle}</p>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-user">
          <span className="avatar avatar-sm" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <div className="topbar-user-text">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={handleLogout}
          aria-label="Log out"
          title="Log out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
