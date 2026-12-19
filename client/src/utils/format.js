const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Dates from the API are stored as UTC midnight. Format them in UTC so a
 * date-only value such as "2026-12-19" always displays as December 19.
 */
export const formatDate = (value, options = {}) => {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
    ...options,
  });
};

export const formatMonthDay = (value) => {
  if (!value) return { month: '—', day: '—' };

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { month: '—', day: '—' };

  return {
    month: date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
    day: date.toLocaleDateString('en-US', { day: 'numeric', timeZone: 'UTC' }),
  };
};

export const formatLongDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

/** Convert an API date value to the YYYY-MM-DD format used by <input type="date">. */
export const toDateInput = (value) => {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toISOString().slice(0, 10);
};

export const todayInputUTC = () => new Date().toISOString().slice(0, 10);

export const addDaysInput = (days) => {
  const now = new Date();
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days));
  return date.toISOString().slice(0, 10);
};

export const getStartOfTodayUTC = () => {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
};

/** Whole days from today (UTC) to a date. Negative values are in the past. */
export const daysUntil = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 0;

  return Math.round((date.getTime() - getStartOfTodayUTC()) / MS_PER_DAY);
};

/** A task is overdue when it is not completed and its due day has passed. */
export const isTaskOverdue = (task) =>
  Boolean(task) && task.status !== 'Completed' && daysUntil(task.dueDate) < 0;

export const dueLabel = (value) => {
  const days = daysUntil(value);

  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days === -1) return 'Due yesterday';
  if (days > 1 && days <= 7) return `Due in ${days} days`;
  if (days < -1) return `${Math.abs(days)} days overdue`;

  return `Due ${formatDate(value)}`;
};

export const getInitials = (name = '') => {
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return initials || 'U';
};

export const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export const pluralize = (count, singular, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`;
