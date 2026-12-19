const BADGE_CLASSES = {
  Planning: 'badge-neutral',
  Active: 'badge-info',
  Completed: 'badge-success',
  'To Do': 'badge-neutral',
  'In Progress': 'badge-warning',
};

export function StatusBadge({ status }) {
  const tone = BADGE_CLASSES[status] || 'badge-neutral';

  return (
    <span className={`badge ${tone}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}

const PRIORITY_CLASSES = {
  Low: 'priority-low',
  Medium: 'priority-medium',
  High: 'priority-high',
};

export function PriorityBadge({ priority }) {
  const tone = PRIORITY_CLASSES[priority] || 'priority-medium';

  return (
    <span className={`priority-badge ${tone}`}>
      <span className="priority-mark" aria-hidden="true" />
      {priority}
    </span>
  );
}

export function statusSelectClass(status) {
  if (status === 'Completed') return 'is-completed';
  if (status === 'In Progress') return 'is-progress';
  return 'is-todo';
}
