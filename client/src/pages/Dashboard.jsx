import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  FolderKanban,
  ListTodo,
  Plus,
  Timer,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import dashboardService from '../services/dashboardService';
import { getApiError } from '../services/api';
import StatCard from '../components/StatCard';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/LoadingState';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import {
  formatDate,
  formatLongDate,
  formatMonthDay,
  getGreeting,
  isTaskOverdue,
  pluralize,
  todayInputUTC,
} from '../utils/format';

const RING_RADIUS = 34;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setData(await dashboardService.getDashboard());
    } catch (err) {
      setError(getApiError(err, 'Could not load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !data) {
    return <PageLoader label="Loading your dashboard…" />;
  }

  if (error && !data) {
    return (
      <div className="page-message">
        <ErrorAlert message={error} onRetry={loadDashboard} />
      </div>
    );
  }

  if (!data) return null;

  const { stats, recentTasks, upcomingDeadlines } = data;
  const completionOffset =
    RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * stats.completionPercentage) / 100;

  return (
    <div className="dashboard">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">{formatLongDate(todayInputUTC())}</p>
          <h2>
            {getGreeting()}, {user?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="hero-text">
            {stats.totalProjects === 0
              ? 'Create your first project to start planning your work.'
              : stats.overdueTasks > 0
                ? `You have ${pluralize(stats.overdueTasks, 'overdue task')} that ${
                    stats.overdueTasks === 1 ? 'needs' : 'need'
                  } attention.`
                : 'Everything is on track. Here is a clear view of your work.'}
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/projects?new=1" className="btn btn-secondary">
            <FolderKanban size={16} />
            New project
          </Link>
          <Link to="/tasks?new=1" className="btn btn-primary">
            <Plus size={16} />
            New task
          </Link>
        </div>
      </section>

      {error && <ErrorAlert message={error} onRetry={loadDashboard} />}

      <section className="stat-grid" aria-label="Workspace summary">
        <StatCard
          label="Total projects"
          value={stats.totalProjects}
          icon={FolderKanban}
          tone="blue"
          hint="Projects in your workspace"
        />
        <StatCard
          label="Total tasks"
          value={stats.totalTasks}
          icon={ListTodo}
          tone="indigo"
          hint="Across all projects"
        />
        <StatCard
          label="Completed tasks"
          value={stats.completedTasks}
          icon={CheckCircle2}
          tone="green"
          hint="Work finished"
        />
        <StatCard
          label="In progress"
          value={stats.inProgressTasks}
          icon={Timer}
          tone="amber"
          hint="Tasks being worked on"
        />
        <StatCard
          label="Pending tasks"
          value={stats.pendingTasks}
          icon={CircleDot}
          tone="slate"
          hint="To do and not started"
        />
        <StatCard
          label="Overdue tasks"
          value={stats.overdueTasks}
          icon={AlertTriangle}
          tone="red"
          hint="Past due and incomplete"
        />
      </section>

      <section className="card completion-card" aria-label="Task completion">
        <div className="completion-info">
          <span className="eyebrow">Completion rate</span>
          <h3>
            {stats.completedTasks} of {pluralize(stats.totalTasks, 'task')} completed
          </h3>
          <p>
            {stats.totalTasks === 0
              ? 'Add your first task to start tracking progress.'
              : stats.completionPercentage === 100
                ? 'Every task in your workspace is complete.'
                : 'Update a task status to move your progress forward.'}
          </p>
          <div
            className="progress progress-lg"
            role="progressbar"
            aria-valuenow={stats.completionPercentage}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Task completion percentage"
          >
            <div className="progress-bar" style={{ width: `${stats.completionPercentage}%` }} />
          </div>
        </div>

        <div
          className="completion-ring"
          role="img"
          aria-label={`${stats.completionPercentage}% of tasks completed`}
        >
          <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true">
            <circle className="ring-track" cx="46" cy="46" r={RING_RADIUS} />
            <circle
              className="ring-value"
              cx="46"
              cy="46"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={completionOffset}
            />
          </svg>
          <strong>{stats.completionPercentage}%</strong>
        </div>
      </section>

      <div className="dashboard-columns">
        <section className="card list-card">
          <div className="card-header">
            <div>
              <h3>Recent tasks</h3>
              <p className="card-subtitle">The latest tasks added to your workspace</p>
            </div>
            <Link to="/tasks" className="link-inline">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <EmptyState
              compact
              icon={ListTodo}
              title="No tasks yet"
              description="Create a task and assign it to a project to get started."
              action={
                <Link to="/tasks?new=1" className="btn btn-primary btn-sm">
                  <Plus size={15} />
                  Create a task
                </Link>
              }
            />
          ) : (
            <div className="recent-list">
              {recentTasks.map((task) => {
                const overdue = isTaskOverdue(task);

                return (
                  <div key={task._id} className={`recent-item ${overdue ? 'is-overdue' : ''}`}>
                    <div className="recent-main">
                      <div className="recent-title-row">
                        <span className="recent-title">{task.title}</span>
                        {overdue && <span className="overdue-tag">Overdue</span>}
                      </div>
                      <span className="recent-project">
                        <FolderKanban size={13} aria-hidden="true" />
                        {task.project?.name || 'No project'}
                      </span>
                    </div>
                    <div className="recent-side">
                      <StatusBadge status={task.status} />
                      <span className="recent-date">
                        <CalendarDays size={13} aria-hidden="true" />
                        {formatDate(task.dueDate)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card list-card">
          <div className="card-header">
            <div>
              <h3>Upcoming deadlines</h3>
              <p className="card-subtitle">Incomplete tasks due today or later</p>
            </div>
            <Link to="/tasks?sort=dueDate%3Aasc" className="link-inline">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <EmptyState
              compact
              icon={Clock3}
              title="No upcoming deadlines"
              description="You have no incomplete tasks due today or later."
            />
          ) : (
            <div className="deadline-list">
              {upcomingDeadlines.map((task) => {
                const { month, day } = formatMonthDay(task.dueDate);

                return (
                  <div key={task._id} className="deadline-item">
                    <div className="deadline-date" aria-hidden="true">
                      <span>{month}</span>
                      <strong>{day}</strong>
                    </div>
                    <div className="deadline-main">
                      <span className="deadline-title">{task.title}</span>
                      <span className="deadline-project">
                        <FolderKanban size={13} aria-hidden="true" />
                        {task.project?.name || 'No project'}
                      </span>
                    </div>
                    <div className="deadline-side">
                      <span className="deadline-when">{formatDate(task.dueDate)}</span>
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
