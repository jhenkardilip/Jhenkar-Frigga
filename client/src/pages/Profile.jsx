import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  ListTodo,
  LogOut,
  Save,
  ShieldCheck,
} from 'lucide-react';
import FormField from '../components/FormField';
import ErrorAlert from '../components/ErrorAlert';
import LoadingState, { Spinner } from '../components/LoadingState';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import dashboardService from '../services/dashboardService';
import { getApiError, getFieldErrors } from '../services/api';
import { formatDate, getInitials } from '../utils/format';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  useEffect(() => {
    setForm({ name: user?.name || '', email: user?.email || '' });
  }, [user]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');

    try {
      const data = await dashboardService.getDashboard();
      setStats(data.stats);
    } catch (err) {
      setStatsError(getApiError(err, 'Could not load your workspace stats.'));
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitError('');

    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    const name = form.name.trim();
    const email = form.email.trim();

    if (name.length < 2) nextErrors.name = 'Name must be at least 2 characters.';
    else if (name.length > 60) nextErrors.name = 'Name cannot be more than 60 characters.';

    if (!email) nextErrors.email = 'Email is required.';
    else if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Enter a valid email address.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setErrors({});
    setSubmitError('');

    try {
      await updateProfile({ name, email });
      toast.success('Profile updated successfully.');
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setSubmitError(getApiError(error, 'Could not update your profile. Please try again.'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="profile-grid">
      <div className="profile-left">
        <section className="card profile-card">
          <div className="profile-avatar" aria-hidden="true">
            {getInitials(user?.name)}
          </div>
          <h2>{user?.name}</h2>
          <p className="profile-email">{user?.email}</p>
          <span className="profile-role">Workspace owner</span>

          <dl className="profile-facts">
            <div>
              <dt>
                <CalendarDays size={15} aria-hidden="true" />
                Member since
              </dt>
              <dd>{formatDate(user?.createdAt)}</dd>
            </div>
            <div>
              <dt>
                <ShieldCheck size={15} aria-hidden="true" />
                Session
              </dt>
              <dd>JWT protected</dd>
            </div>
          </dl>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3>Workspace at a glance</h3>
              <p className="card-subtitle">Your totals across TaskFlow</p>
            </div>
          </div>

          {statsLoading ? (
            <LoadingState compact label="Loading your stats…" />
          ) : statsError ? (
            <ErrorAlert message={statsError} onRetry={loadStats} />
          ) : stats ? (
            <div className="mini-stats">
              <div className="mini-stat">
                <span className="mini-stat-icon tone-blue">
                  <FolderKanban size={17} aria-hidden="true" />
                </span>
                <div>
                  <strong>{stats.totalProjects}</strong>
                  <span>Projects</span>
                </div>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-icon tone-indigo">
                  <ListTodo size={17} aria-hidden="true" />
                </span>
                <div>
                  <strong>{stats.totalTasks}</strong>
                  <span>Total tasks</span>
                </div>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-icon tone-green">
                  <CheckCircle2 size={17} aria-hidden="true" />
                </span>
                <div>
                  <strong>{stats.completedTasks}</strong>
                  <span>Completed</span>
                </div>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-icon tone-amber">
                  <ShieldCheck size={17} aria-hidden="true" />
                </span>
                <div>
                  <strong>{stats.completionPercentage}%</strong>
                  <span>Completion</span>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>

      <div className="profile-right">
        <section className="card">
          <div className="card-header">
            <div>
              <h3>Personal information</h3>
              <p className="card-subtitle">
                Update the name and email shown in your workspace.
              </p>
            </div>
          </div>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <FormField label="Full name" htmlFor="profile-name" error={errors.name} required>
              <input
                id="profile-name"
                name="name"
                type="text"
                className="input"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                maxLength={60}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'profile-name-error' : undefined}
              />
            </FormField>

            <FormField label="Email address" htmlFor="profile-email" error={errors.email} required>
              <input
                id="profile-email"
                name="email"
                type="email"
                className="input"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'profile-email-error' : undefined}
              />
            </FormField>

            <ErrorAlert message={submitError} />

            <div className="form-actions form-actions-start">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <Spinner size={15} /> : <Save size={16} />}
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </section>

        <section className="card security-card">
          <div className="card-header">
            <div>
              <h3>Session &amp; security</h3>
              <p className="card-subtitle">How TaskFlow protects your account</p>
            </div>
          </div>
          <p className="body-text">
            Your password is hashed with bcrypt and is never returned by the API. Your session uses
            a signed JWT stored in this browser, and every project, task and dashboard request is
            limited to your own account.
          </p>
          <div className="form-actions form-actions-start">
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Profile;
