import { CalendarDays, FolderKanban, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge, statusSelectClass } from './StatusBadge';
import { Spinner } from './LoadingState';
import { TASK_STATUSES } from '../utils/constants';
import { daysUntil, dueLabel, formatDate, isTaskOverdue } from '../utils/format';

function DueInfo({ task, overdue }) {
  const rawDays = daysUntil(task.dueDate);
  const days = Math.abs(rawDays);
  let subtext;

  if (overdue) {
    subtext = `Overdue by ${days} ${days === 1 ? 'day' : 'days'}`;
  } else if (task.status === 'Completed') {
    subtext =
      rawDays < 0
        ? `Completed ${days} ${days === 1 ? 'day' : 'days'} late`
        : 'Completed';
  } else {
    subtext = dueLabel(task.dueDate);
  }

  return (
    <div className={`due-cell ${overdue ? 'is-overdue' : ''}`}>
      <CalendarDays size={15} aria-hidden="true" />
      <div>
        <span>{formatDate(task.dueDate)}</span>
        <small>{subtext}</small>
      </div>
    </div>
  );
}

function StatusSelect({ task, updating, onStatusChange }) {
  const overdue = isTaskOverdue(task);

  return (
    <select
      className={`status-select ${statusSelectClass(task.status)} ${updating ? 'is-updating' : ''}`}
      value={task.status}
      onChange={(event) => onStatusChange(task, event.target.value)}
      disabled={updating}
      aria-label={`Status for ${task.title}`}
      title={overdue ? 'Overdue task: change the status when work is finished' : 'Update task status'}
    >
      {TASK_STATUSES.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  );
}

function TaskTable({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  updatingId,
  loadingTaskId,
}) {
  return (
    <>
      <div className="card task-table-card desktop-only">
        <div className="table-scroll">
          <table className="task-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => {
                const overdue = isTaskOverdue(task);
                const isUpdating = updatingId === task._id;
                const isLoadingTask = loadingTaskId === task._id;

                return (
                  <tr key={task._id} className={overdue ? 'is-overdue' : ''}>
                    <td>
                      <div className="task-title-cell">
                        <div className="task-title-row">
                          <span className="task-title">{task.title}</span>
                          {overdue && <span className="overdue-tag">Overdue</span>}
                        </div>
                        {task.description && <span className="task-desc">{task.description}</span>}
                      </div>
                    </td>
                    <td>
                      <span className="project-cell">
                        <FolderKanban size={14} aria-hidden="true" />
                        {task.project?.name || 'No project'}
                      </span>
                    </td>
                    <td>
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td>
                      <StatusSelect task={task} updating={isUpdating} onStatusChange={onStatusChange} />
                    </td>
                    <td>
                      <DueInfo task={task} overdue={overdue} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => onEdit(task)}
                          disabled={isLoadingTask}
                          aria-label={`Edit ${task.title}`}
                          title="Edit task"
                        >
                          {isLoadingTask ? <Spinner size={15} /> : <Pencil size={16} />}
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button-danger"
                          onClick={() => onDelete(task)}
                          aria-label={`Delete ${task.title}`}
                          title="Delete task"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="task-mobile-list mobile-only">
        {tasks.map((task) => {
          const overdue = isTaskOverdue(task);
          const isUpdating = updatingId === task._id;
          const isLoadingTask = loadingTaskId === task._id;

          return (
            <article key={task._id} className={`card task-card ${overdue ? 'is-overdue' : ''}`}>
              <div className="task-card-top">
                <div className="task-title-row">
                  <h3 className="task-title">{task.title}</h3>
                  {overdue && <span className="overdue-tag">Overdue</span>}
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => onEdit(task)}
                    disabled={isLoadingTask}
                    aria-label={`Edit ${task.title}`}
                  >
                    {isLoadingTask ? <Spinner size={15} /> : <Pencil size={16} />}
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button-danger"
                    onClick={() => onDelete(task)}
                    aria-label={`Delete ${task.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {task.description && <p className="task-card-desc">{task.description}</p>}

              <div className="task-meta">
                <span className="project-cell">
                  <FolderKanban size={14} aria-hidden="true" />
                  {task.project?.name || 'No project'}
                </span>
                <PriorityBadge priority={task.priority} />
              </div>

              <div className="task-card-footer">
                <DueInfo task={task} overdue={overdue} />
                <StatusSelect task={task} updating={isUpdating} onStatusChange={onStatusChange} />
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export default TaskTable;
