import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ListTodo, Plus, Search, SearchX, X } from 'lucide-react';
import projectService from '../services/projectService';
import taskService from '../services/taskService';
import { getApiError } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import useToast from '../hooks/useToast';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import LoadingState, { Spinner } from '../components/LoadingState';
import ConfirmDialog from '../components/ConfirmDialog';
import TaskTable from '../components/TaskTable';
import TaskFormModal from '../components/TaskFormModal';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants';
import { pluralize } from '../utils/format';

const SORT_OPTIONS = [
  { value: 'dueDate:asc', label: 'Deadline: earliest first' },
  { value: 'dueDate:desc', label: 'Deadline: latest first' },
  { value: 'createdAt:desc', label: 'Newest created first' },
  { value: 'title:asc', label: 'Title: A to Z' },
];

const DEFAULT_SORT = 'dueDate:asc';

function Tasks() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const projectParam = searchParams.get('project') || '';

  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState(projectParam);
  const [sortValue, setSortValue] = useState(DEFAULT_SORT);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [updatingId, setUpdatingId] = useState(null);
  const [loadingTaskId, setLoadingTaskId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const requestRef = useRef(0);

  // Keep the project filter in sync with links such as /tasks?project=<id>.
  useEffect(() => {
    setProjectFilter(projectParam);
  }, [projectParam]);

  // Open the create dialog when arriving from a "New task" shortcut.
  useEffect(() => {
    if (searchParams.get('new') !== '1') return;

    setEditingTask(null);
    setFormOpen(true);

    const next = new URLSearchParams(searchParams);
    next.delete('new');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const loadProjects = useCallback(async () => {
    setProjectsLoading(true);
    setProjectsError('');

    try {
      const data = await projectService.list({ sort: 'name_asc' });
      setProjects(data);
    } catch (err) {
      setProjectsError(getApiError(err, 'Could not load projects.'));
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const taskQuery = useMemo(() => {
    const [sortBy, order] = sortValue.split(':');
    const params = { sortBy, order };

    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (statusFilter) params.status = statusFilter;
    if (priorityFilter) params.priority = priorityFilter;
    if (projectFilter) params.project = projectFilter;

    return params;
  }, [debouncedSearch, statusFilter, priorityFilter, projectFilter, sortValue]);

  const loadTasks = useCallback(async () => {
    const requestId = ++requestRef.current;
    setLoading(true);
    setError('');

    try {
      const data = await taskService.list(taskQuery);
      if (requestRef.current === requestId) setTasks(data);
    } catch (err) {
      if (requestRef.current === requestId) {
        setError(getApiError(err, 'Could not load tasks. Please try again.'));
      }
    } finally {
      if (requestRef.current === requestId) setLoading(false);
    }
  }, [taskQuery]);

  useEffect(() => {
    loadTasks();
    return () => {
      requestRef.current += 1;
    };
  }, [loadTasks]);

  const hasFilters = Boolean(
    search.trim() ||
      statusFilter ||
      priorityFilter ||
      projectFilter ||
      sortValue !== DEFAULT_SORT
  );

  const updateProjectParam = (value) => {
    const next = new URLSearchParams(searchParams);

    if (value) next.set('project', value);
    else next.delete('project');
    next.delete('new');

    setSearchParams(next, { replace: true });
  };

  const handleProjectFilterChange = (value) => {
    setProjectFilter(value);
    updateProjectParam(value);
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setSortValue(DEFAULT_SORT);
    setProjectFilter('');
    updateProjectParam('');
  };

  const openCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingTask(null);
  };

  const handleEdit = async (task) => {
    setLoadingTaskId(task._id);

    try {
      const fullTask = await taskService.getById(task._id);
      setEditingTask(fullTask);
      setFormOpen(true);
    } catch (err) {
      toast.error(getApiError(err, 'Could not load the task. It may have been deleted.'));
      loadTasks();
    } finally {
      setLoadingTaskId(null);
    }
  };

  const handleSaved = (_savedTask, created) => {
    closeForm();
    toast.success(created ? 'Task created successfully.' : 'Task updated successfully.');
    loadTasks();
  };

  const handleStatusChange = async (task, nextStatus) => {
    if (nextStatus === task.status) return;

    const previousStatus = task.status;
    setUpdatingId(task._id);
    setTasks((current) =>
      current.map((item) => (item._id === task._id ? { ...item, status: nextStatus } : item))
    );

    try {
      await taskService.update(task._id, { status: nextStatus });
      toast.success(`"${task.title}" moved to ${nextStatus}.`);
      await loadTasks();
    } catch (err) {
      setTasks((current) =>
        current.map((item) =>
          item._id === task._id ? { ...item, status: previousStatus } : item
        )
      );
      toast.error(getApiError(err, 'Could not update the task status. Please try again.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      await taskService.remove(deleteTarget._id);
      toast.success(`"${deleteTarget.title}" was deleted.`);
      setDeleteTarget(null);
      await loadTasks();
    } catch (err) {
      toast.error(getApiError(err, 'Could not delete the task. Please try again.'));
    } finally {
      setDeleting(false);
    }
  };

  const countLabel =
    loading && tasks.length === 0
      ? 'Loading tasks…'
      : hasFilters
        ? `${pluralize(tasks.length, 'task')} ${tasks.length === 1 ? 'matches' : 'match'} your filters`
        : `${pluralize(tasks.length, 'task')} in your workspace`;

  const selectedProjectMissing =
    projectFilter && !projects.some((project) => project._id === projectFilter);

  const showNoProjectsHint = !projectsLoading && !projectsError && projects.length === 0;

  return (
    <div className="tasks-page">
      <div className="list-header">
        <div>
          <h2>All tasks</h2>
          <p className="list-subtitle">
            {countLabel}
            {loading && tasks.length > 0 && (
              <span className="refresh-indicator">
                <Spinner size={13} /> Updating…
              </span>
            )}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} />
          New task
        </button>
      </div>

      {showNoProjectsHint && (
        <div className="alert alert-info" role="status">
          <ListTodo size={18} className="alert-icon" aria-hidden="true" />
          <span className="alert-message">
            You need a project before you can add tasks. Use <strong>New project</strong> on the
            Projects page to create one.
          </span>
        </div>
      )}

      <section className="card toolbar-card" aria-label="Task filters">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              placeholder="Search tasks by title or description…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search tasks"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear task search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="toolbar-filters">
            <div className="filter-field">
              <label htmlFor="task-filter-status">Status</label>
              <select
                id="task-filter-status"
                className="input select select-sm"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="">All statuses</option>
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="task-filter-priority">Priority</label>
              <select
                id="task-filter-priority"
                className="input select select-sm"
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
              >
                <option value="">All priorities</option>
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="task-filter-project">Project</label>
              <select
                id="task-filter-project"
                className="input select select-sm"
                value={projectFilter}
                onChange={(event) => handleProjectFilterChange(event.target.value)}
              >
                <option value="">All projects</option>
                {selectedProjectMissing && (
                  <option value={projectFilter}>Selected project</option>
                )}
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="task-filter-sort">Sort by</label>
              <select
                id="task-filter-sort"
                className="input select select-sm"
                value={sortValue}
                onChange={(event) => setSortValue(event.target.value)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button type="button" className="btn btn-ghost btn-sm toolbar-clear" onClick={clearFilters}>
                <X size={15} />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {projectsError && (
        <ErrorAlert message={`Project list unavailable: ${projectsError}`} onRetry={loadProjects} />
      )}

      {error && tasks.length > 0 && <ErrorAlert message={error} onRetry={loadTasks} />}

      {loading && tasks.length === 0 ? (
        <LoadingState label="Loading tasks…" />
      ) : error && tasks.length === 0 ? (
        <ErrorAlert message={error} onRetry={loadTasks} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={hasFilters ? SearchX : ListTodo}
          title={hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
          description={
            hasFilters
              ? 'Try a different search term, or clear one or more filters to see more tasks.'
              : 'Create a task and assign it to a project to start tracking your work.'
          }
          action={
            hasFilters ? (
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                <Plus size={16} />
                Create your first task
              </button>
            )
          }
        />
      ) : (
        <div className={loading ? 'is-refreshing' : ''}>
          <TaskTable
            tasks={tasks}
            onEdit={handleEdit}
            onDelete={setDeleteTarget}
            onStatusChange={handleStatusChange}
            updatingId={updatingId}
            loadingTaskId={loadingTaskId}
          />
        </div>
      )}

      <TaskFormModal
        open={formOpen}
        task={editingTask}
        projects={projects}
        projectsLoading={projectsLoading}
        projectsError={projectsError}
        onRetryProjects={loadProjects}
        defaultProjectId={projectFilter}
        onClose={closeForm}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete task"
        message={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently deleted. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default Tasks;
