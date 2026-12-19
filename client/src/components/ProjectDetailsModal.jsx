import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, ListTodo } from 'lucide-react';
import Modal from './Modal';
import LoadingState from './LoadingState';
import ErrorAlert from './ErrorAlert';
import { StatusBadge } from './StatusBadge';
import projectService from '../services/projectService';
import { getApiError } from '../services/api';
import { formatDate } from '../utils/format';

function ProjectDetailsModal({ projectId, open, onClose }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadProject = useCallback(async () => {
    if (!projectId) return;

    setLoading(true);
    setError('');

    try {
      const data = await projectService.getById(projectId);
      setProject(data);
    } catch (err) {
      setError(getApiError(err, 'Could not load project details.'));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (!open) return;

    setProject(null);
    loadProject();
  }, [open, loadProject]);

  const taskCount = project?.taskCount || 0;
  const completedCount = project?.completedTaskCount || 0;
  const progress = taskCount === 0 ? 0 : Math.round((completedCount / taskCount) * 100);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project?.name || 'Project details'}
      subtitle="Project overview"
    >
      {loading ? (
        <LoadingState label="Loading project details…" compact />
      ) : error ? (
        <ErrorAlert message={error} onRetry={loadProject} />
      ) : project ? (
        <div className="details">
          <div className="details-top">
            <StatusBadge status={project.status} />
            <span className="details-meta">Created {formatDate(project.createdAt)}</span>
          </div>

          <p className={`details-description ${project.description ? '' : 'is-muted'}`}>
            {project.description || 'No description was added for this project.'}
          </p>

          <div className="details-grid">
            <div className="detail-item">
              <span>
                <CalendarDays size={15} aria-hidden="true" />
                Start date
              </span>
              <strong>{formatDate(project.startDate)}</strong>
            </div>
            <div className="detail-item">
              <span>
                <CalendarDays size={15} aria-hidden="true" />
                Deadline
              </span>
              <strong>{formatDate(project.deadline)}</strong>
            </div>
            <div className="detail-item">
              <span>
                <ListTodo size={15} aria-hidden="true" />
                Total tasks
              </span>
              <strong>{taskCount}</strong>
            </div>
            <div className="detail-item">
              <span>
                <CheckCircle2 size={15} aria-hidden="true" />
                Completed tasks
              </span>
              <strong>{completedCount}</strong>
            </div>
          </div>

          <div className="details-progress">
            <div className="progress-label">
              <span>Task progress</span>
              <strong>{progress}%</strong>
            </div>
            <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100" aria-label="Project task progress">
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <Link
              to={`/tasks?project=${project._id}`}
              className="btn btn-primary"
              onClick={onClose}
            >
              <ListTodo size={16} />
              View tasks
            </Link>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

export default ProjectDetailsModal;
