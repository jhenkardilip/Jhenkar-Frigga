import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban } from 'lucide-react';
import Modal from './Modal';
import FormField from './FormField';
import ErrorAlert from './ErrorAlert';
import LoadingState, { Spinner } from './LoadingState';
import taskService from '../services/taskService';
import { getApiError, getFieldErrors } from '../services/api';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants';
import { addDaysInput, toDateInput } from '../utils/format';

function TaskFormModal({
  open,
  task,
  projects,
  projectsLoading,
  projectsError,
  onRetryProjects,
  defaultProjectId,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(task);
  const [form, setForm] = useState({
    title: '',
    description: '',
    project: '',
    priority: 'Medium',
    status: 'To Do',
    dueDate: addDaysInput(3),
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    const taskProjectId = task?.project?._id || task?.project || '';
    const preferredProject =
      taskProjectId ||
      (projects.some((project) => project._id === defaultProjectId) ? defaultProjectId : '') ||
      projects[0]?._id ||
      '';

    setForm(
      task
        ? {
            title: task.title || '',
            description: task.description || '',
            project: taskProjectId,
            priority: task.priority || 'Medium',
            status: task.status || 'To Do',
            dueDate: toDateInput(task.dueDate),
          }
        : {
            title: '',
            description: '',
            project: preferredProject,
            priority: 'Medium',
            status: 'To Do',
            dueDate: addDaysInput(3),
          }
    );
    setErrors({});
    setSubmitError('');
    setSaving(false);
    // The project list is intentionally read only when the modal opens or the task changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task, defaultProjectId]);

  // If the modal opened before projects finished loading, pick the first one once it arrives.
  useEffect(() => {
    if (open && !task && !form.project && projects.length > 0) {
      setForm((current) => ({ ...current, project: projects[0]._id }));
    }
  }, [open, task, projects, form.project]);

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
    const title = form.title.trim();
    const description = form.description.trim();

    if (title.length < 2) nextErrors.title = 'Task title must be at least 2 characters.';
    else if (title.length > 150) nextErrors.title = 'Task title cannot be more than 150 characters.';

    if (description.length > 2000) {
      nextErrors.description = 'Description cannot be more than 2000 characters.';
    }

    if (!form.project) nextErrors.project = 'Please select a project.';
    if (!form.dueDate) nextErrors.dueDate = 'Due date is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setErrors({});
    setSubmitError('');

    try {
      const payload = {
        title,
        description,
        project: form.project,
        priority: form.priority,
        status: form.status,
        dueDate: form.dueDate,
      };

      const saved = isEdit
        ? await taskService.update(task._id, payload)
        : await taskService.create(payload);

      onSaved(saved, !isEdit);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setSubmitError(getApiError(error, 'Could not save the task. Please try again.'));
      }
    } finally {
      setSaving(false);
    }
  };

  let content;

  if (projectsLoading) {
    content = <LoadingState label="Loading your projects…" compact />;
  } else if (projectsError) {
    content = <ErrorAlert message={projectsError} onRetry={onRetryProjects} />;
  } else if (projects.length === 0) {
    content = (
      <div className="callout">
        <span className="callout-icon" aria-hidden="true">
          <FolderKanban size={20} />
        </span>
        <div>
          <h3>Create a project first</h3>
          <p>Every task belongs to a project. Create a project, then come back to add tasks.</p>
          <Link to="/projects?new=1" className="btn btn-primary btn-sm" onClick={onClose}>
            Go to Projects
          </Link>
        </div>
      </div>
    );
  } else {
    content = (
      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Task title" htmlFor="task-title" error={errors.title} required>
          <input
            id="task-title"
            name="title"
            type="text"
            className="input"
            placeholder="e.g. Draft the homepage copy"
            value={form.title}
            onChange={handleChange}
            maxLength={150}
            autoComplete="off"
            autoFocus
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="task-description"
          error={errors.description}
          hint={`Optional. ${form.description.length}/2000 characters.`}
        >
          <textarea
            id="task-description"
            name="description"
            className="input textarea"
            rows={3}
            placeholder="Add context, notes or acceptance criteria."
            value={form.description}
            onChange={handleChange}
            maxLength={2000}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'task-description-error' : undefined}
          />
        </FormField>

        <FormField label="Project" htmlFor="task-project" error={errors.project} required>
          <select
            id="task-project"
            name="project"
            className="input select"
            value={form.project}
            onChange={handleChange}
            aria-invalid={Boolean(errors.project)}
            aria-describedby={errors.project ? 'task-project-error' : undefined}
          >
            <option value="">Select a project</option>
            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </FormField>

        <div className="form-grid">
          <FormField label="Priority" htmlFor="task-priority" error={errors.priority}>
            <select
              id="task-priority"
              name="priority"
              className="input select"
              value={form.priority}
              onChange={handleChange}
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Status" htmlFor="task-status" error={errors.status}>
            <select
              id="task-status"
              name="status"
              className="input select"
              value={form.status}
              onChange={handleChange}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Due date" htmlFor="task-due-date" error={errors.dueDate} required>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            className="input"
            value={form.dueDate}
            onChange={handleChange}
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={errors.dueDate ? 'task-due-date-error' : undefined}
          />
        </FormField>

        <ErrorAlert message={submitError} />

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving && <Spinner size={15} />}
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={isEdit ? 'Edit task' : 'New task'}
      subtitle={isEdit ? 'Update the details for this task.' : 'Add a task and assign it to a project.'}
    >
      {content}
    </Modal>
  );
}

export default TaskFormModal;
