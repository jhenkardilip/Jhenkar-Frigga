import { useEffect, useState } from 'react';
import Modal from './Modal';
import FormField from './FormField';
import ErrorAlert from './ErrorAlert';
import { Spinner } from './LoadingState';
import projectService from '../services/projectService';
import { getApiError, getFieldErrors } from '../services/api';
import { PROJECT_STATUSES } from '../utils/constants';
import { addDaysInput, toDateInput, todayInputUTC } from '../utils/format';

function ProjectFormModal({ open, project, onClose, onSaved }) {
  const isEdit = Boolean(project);
  const [form, setForm] = useState({
    name: '',
    description: '',
    startDate: todayInputUTC(),
    deadline: addDaysInput(7),
    status: 'Planning',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    setForm(
      project
        ? {
            name: project.name || '',
            description: project.description || '',
            startDate: toDateInput(project.startDate),
            deadline: toDateInput(project.deadline),
            status: project.status || 'Planning',
          }
        : {
            name: '',
            description: '',
            startDate: todayInputUTC(),
            deadline: addDaysInput(7),
            status: 'Planning',
          }
    );
    setErrors({});
    setSubmitError('');
    setSaving(false);
  }, [open, project]);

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
    const description = form.description.trim();

    if (name.length < 2) nextErrors.name = 'Project name must be at least 2 characters.';
    else if (name.length > 100) nextErrors.name = 'Project name cannot be more than 100 characters.';

    if (description.length > 1000) {
      nextErrors.description = 'Description cannot be more than 1000 characters.';
    }

    if (!form.startDate) nextErrors.startDate = 'Start date is required.';
    if (!form.deadline) nextErrors.deadline = 'Deadline is required.';
    else if (form.startDate && form.deadline < form.startDate) {
      nextErrors.deadline = 'Deadline must be on or after the start date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setErrors({});
    setSubmitError('');

    try {
      const payload = {
        name,
        description,
        startDate: form.startDate,
        deadline: form.deadline,
        status: form.status,
      };

      const saved = isEdit
        ? await projectService.update(project._id, payload)
        : await projectService.create(payload);

      onSaved(saved, !isEdit);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setSubmitError(getApiError(error, 'Could not save the project. Please try again.'));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={isEdit ? 'Edit project' : 'New project'}
      subtitle={
        isEdit ? 'Update the details for this project.' : 'Add a project to group related tasks.'
      }
    >
      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Project name" htmlFor="project-name" error={errors.name} required>
          <input
            id="project-name"
            name="name"
            type="text"
            className="input"
            placeholder="e.g. Website redesign"
            value={form.name}
            onChange={handleChange}
            maxLength={100}
            autoComplete="off"
            autoFocus
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'project-name-error' : undefined}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="project-description"
          error={errors.description}
          hint={`Optional. ${form.description.length}/1000 characters.`}
        >
          <textarea
            id="project-description"
            name="description"
            className="input textarea"
            rows={3}
            placeholder="What is this project about?"
            value={form.description}
            onChange={handleChange}
            maxLength={1000}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'project-description-error' : undefined}
          />
        </FormField>

        <div className="form-grid">
          <FormField label="Start date" htmlFor="project-start" error={errors.startDate} required>
            <input
              id="project-start"
              name="startDate"
              type="date"
              className="input"
              value={form.startDate}
              onChange={handleChange}
              aria-invalid={Boolean(errors.startDate)}
              aria-describedby={errors.startDate ? 'project-start-error' : undefined}
            />
          </FormField>

          <FormField label="Deadline" htmlFor="project-deadline" error={errors.deadline} required>
            <input
              id="project-deadline"
              name="deadline"
              type="date"
              className="input"
              value={form.deadline}
              onChange={handleChange}
              aria-invalid={Boolean(errors.deadline)}
              aria-describedby={errors.deadline ? 'project-deadline-error' : undefined}
            />
          </FormField>
        </div>

        <FormField label="Status" htmlFor="project-status" error={errors.status}>
          <select
            id="project-status"
            name="status"
            className="input select"
            value={form.status}
            onChange={handleChange}
          >
            {PROJECT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </FormField>

        <ErrorAlert message={submitError} />

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving && <Spinner size={15} />}
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ProjectFormModal;
