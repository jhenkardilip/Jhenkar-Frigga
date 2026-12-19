import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  Eye,
  FolderKanban,
  ListTodo,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import projectService from '../services/projectService';
import { getApiError } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import useToast from '../hooks/useToast';
import ErrorAlert from '../components/ErrorAlert';
import EmptyState from '../components/EmptyState';
import LoadingState, { Spinner } from '../components/LoadingState';
import ConfirmDialog from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import ProjectFormModal from '../components/ProjectFormModal';
import ProjectDetailsModal from '../components/ProjectDetailsModal';
import { PROJECT_STATUSES } from '../utils/constants';
import { formatDate, pluralize } from '../utils/format';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'deadline_asc', label: 'Deadline: earliest first' },
  { value: 'deadline_desc', label: 'Deadline: latest first' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
];

function Projects() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [detailsId, setDetailsId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const requestRef = useRef(0);

  // Open the create dialog when arriving from a "New project" shortcut.
  useEffect(() => {
    if (searchParams.get('new') !== '1') return;

    setEditingProject(null);
    setFormOpen(true);

    const next = new URLSearchParams(searchParams);
    next.delete('new');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const loadProjects = useCallback(async () => {
    const requestId = ++requestRef.current;
    setLoading(true);
    setError('');

    try {
      const params = { sort: sortBy };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (statusFilter) params.status = statusFilter;

      const data = await projectService.list(params);
      if (requestRef.current === requestId) setProjects(data);
    } catch (err) {
      if (requestRef.current === requestId) {
        setError(getApiError(err, 'Could not load projects. Please try again.'));
      }
    } finally {
      if (requestRef.current === requestId) setLoading(false);
    }
  }, [debouncedSearch, statusFilter, sortBy]);

  useEffect(() => {
    loadProjects();
    return () => {
      requestRef.current += 1;
    };
  }, [loadProjects]);

  const hasFilters = Boolean(search.trim() || statusFilter || sortBy !== 'newest');

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setSortBy('newest');
  };

  const openCreate = () => {
    setEditingProject(null);
    setFormOpen(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingProject(null);
  };

  const handleSaved = (savedProject, created) => {
    closeForm();
    toast.success(created ? 'Project created successfully.' : 'Project updated successfully.');
    loadProjects();
    void savedProject;
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      await projectService.remove(deleteTarget._id);
      toast.success(`"${deleteTarget.name}" was deleted.`);
      setDeleteTarget(null);
      await loadProjects();
    } catch (err) {
      toast.error(getApiError(err, 'Could not delete the project. Please try again.'));
    } finally {
      setDeleting(false);
    }
  };

  const countLabel =
    loading && projects.length === 0
      ? 'Loading projects…'
      : `${pluralize(projects.length, 'project')}${hasFilters ? ' found' : ' in your workspace'}`;

  return (
    <div className="projects-page">
      <div className="list-header">
        <div>
          <h2>All projects</h2>
          <p className="list-subtitle">
            {countLabel}
            {loading && projects.length > 0 && (
              <span className="refresh-indicator">
                <Spinner size={13} /> Updating…
              </span>
            )}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} />
          New project
        </button>
      </div>

      <section className="card toolbar-card" aria-label="Project filters">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              placeholder="Search projects by name or description…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search projects"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear project search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="toolbar-filters">
            <div className="filter-field">
              <label htmlFor="project-filter-status">Status</label>
              <select
                id="project-filter-status"
                className="input select select-sm"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="">All statuses</option>
                {PROJECT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="project-filter-sort">Sort by</label>
              <select
                id="project-filter-sort"
                className="input select select-sm"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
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

      {error && projects.length > 0 && <ErrorAlert message={error} onRetry={loadProjects} />}

      {loading && projects.length === 0 ? (
        <LoadingState label="Loading projects…" />
      ) : error && projects.length === 0 ? (
        <ErrorAlert message={error} onRetry={loadProjects} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={hasFilters ? 'No projects match your filters' : 'No projects yet'}
          description={
            hasFilters
              ? 'Try a different search term, status or sort option.'
              : 'Create your first project to start grouping tasks and tracking progress.'
          }
          action={
            hasFilters ? (
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                <Plus size={16} />
                Create your first project
              </button>
            )
          }
        />
      ) : (
        <div className={`project-grid ${loading ? 'is-refreshing' : ''}`}>
          {projects.map((project) => {
            const taskCount = project.taskCount || 0;
            const completedCount = project.completedTaskCount || 0;
            const progress = taskCount === 0 ? 0 : Math.round((completedCount / taskCount) * 100);

            return (
              <article key={project._id} className="card project-card">
                <div className="project-card-top">
                  <span className="project-icon" aria-hidden="true">
                    <FolderKanban size={19} />
                  </span>
                  <StatusBadge status={project.status} />
                </div>

                <h3 className="project-card-name">{project.name}</h3>
                <p className={`project-desc ${project.description ? '' : 'is-muted'}`}>
                  {project.description || 'No description added for this project.'}
                </p>

                <div className="project-dates">
                  <CalendarDays size={15} aria-hidden="true" />
                  <span>
                    {formatDate(project.startDate)} <span aria-hidden="true">–</span>{' '}
                    {formatDate(project.deadline)}
                  </span>
                </div>

                <div className="project-progress">
                  <div className="progress-label">
                    <span>Task progress</span>
                    <strong>
                      {completedCount} of {pluralize(taskCount, 'task')} completed
                    </strong>
                  </div>
                  <div
                    className="progress"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-label={`${project.name} task progress`}
                  >
                    <div className="progress-bar" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setDetailsId(project._id)}
                  >
                    <Eye size={15} />
                    View
                  </button>
                  <Link to={`/tasks?project=${project._id}`} className="btn btn-ghost btn-sm">
                    <ListTodo size={15} />
                    Tasks
                  </Link>
                  <span className="card-actions-spacer" />
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => openEdit(project)}
                    aria-label={`Edit ${project.name}`}
                    title="Edit project"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button-danger"
                    onClick={() => setDeleteTarget(project)}
                    aria-label={`Delete ${project.name}`}
                    title="Delete project"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ProjectFormModal
        open={formOpen}
        project={editingProject}
        onClose={closeForm}
        onSaved={handleSaved}
      />

      <ProjectDetailsModal
        open={Boolean(detailsId)}
        projectId={detailsId}
        onClose={() => setDetailsId(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" and all of its tasks will be permanently deleted. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete project"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default Projects;
