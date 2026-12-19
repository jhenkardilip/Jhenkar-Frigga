import Project, { PROJECT_STATUSES } from '../models/Project.js';
import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';

const PROJECT_SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name_asc: { name: 1 },
  name_desc: { name: -1 },
  deadline_asc: { deadline: 1 },
  deadline_desc: { deadline: -1 },
};

const PROJECT_UPDATE_FIELDS = ['name', 'description', 'startDate', 'deadline', 'status'];

const queryString = (value) => (typeof value === 'string' ? value.trim() : '');

/**
 * Count tasks for each project owned by the user.
 * Returns a Map keyed by project id string.
 */
const getTaskStats = async (projectIds, userId) => {
  const stats = new Map(
    projectIds.map((id) => [id.toString(), { taskCount: 0, completedTaskCount: 0 }])
  );

  if (projectIds.length === 0) {
    return stats;
  }

  const tasks = await Task.find({ user: userId, project: { $in: projectIds } })
    .select('project status')
    .lean();

  for (const task of tasks) {
    const entry = stats.get(task.project.toString());

    if (entry) {
      entry.taskCount += 1;
      if (task.status === 'Completed') {
        entry.completedTaskCount += 1;
      }
    }
  }

  return stats;
};

const withStats = (project, stats) => ({
  ...project.toObject(),
  ...(stats || { taskCount: 0, completedTaskCount: 0 }),
});

/**
 * @route   POST /api/projects
 * @access  Private
 */
export const createProject = asyncHandler(async (req, res) => {
  const { name, description = '', startDate, deadline, status = 'Planning' } = req.body;

  if (deadline.getTime() < startDate.getTime()) {
    throw new ApiError(400, 'Validation failed', {
      deadline: 'Deadline must be on or after the start date',
    });
  }

  const project = await Project.create({
    user: req.user._id,
    name,
    description,
    startDate,
    deadline,
    status,
  });

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: withStats(project),
  });
});

/**
 * @route   GET /api/projects
 * @access  Private
 * @query   search, status, sort
 */
export const getProjects = asyncHandler(async (req, res) => {
  const search = queryString(req.query.search);
  const status = queryString(req.query.status);
  const sortKey = queryString(req.query.sort) || 'newest';

  const filter = { user: req.user._id };

  if (status) {
    if (!PROJECT_STATUSES.includes(status)) {
      throw new ApiError(400, `Invalid status filter. Use one of: ${PROJECT_STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { description: pattern }];
  }

  if (!Object.prototype.hasOwnProperty.call(PROJECT_SORTS, sortKey)) {
    throw new ApiError(
      400,
      `Invalid sort option. Use one of: ${Object.keys(PROJECT_SORTS).join(', ')}`
    );
  }

  const projects = await Project.find(filter).sort(PROJECT_SORTS[sortKey]);
  const stats = await getTaskStats(
    projects.map((project) => project._id),
    req.user._id
  );

  res.json({
    success: true,
    count: projects.length,
    data: projects.map((project) => withStats(project, stats.get(project._id.toString()))),
  });
});

/**
 * @route   GET /api/projects/:id
 * @access  Private
 */
export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, user: req.user._id });

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const stats = await getTaskStats([project._id], req.user._id);

  res.json({
    success: true,
    data: withStats(project, stats.get(project._id.toString())),
  });
});

/**
 * @route   PUT /api/projects/:id
 * @access  Private
 */
export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, user: req.user._id });

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const updates = {};

  for (const field of PROJECT_UPDATE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Provide at least one field to update');
  }

  const nextStartDate = updates.startDate ?? project.startDate;
  const nextDeadline = updates.deadline ?? project.deadline;

  if (nextDeadline.getTime() < nextStartDate.getTime()) {
    throw new ApiError(400, 'Validation failed', {
      deadline: 'Deadline must be on or after the start date',
    });
  }

  Object.assign(project, updates);
  await project.save();

  const stats = await getTaskStats([project._id], req.user._id);

  res.json({
    success: true,
    message: 'Project updated successfully',
    data: withStats(project, stats.get(project._id.toString())),
  });
});

/**
 * @route   DELETE /api/projects/:id
 * @access  Private
 * @description Deletes the project and all tasks that belong to it.
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const deleted = await Task.deleteMany({ project: project._id, user: req.user._id });

  res.json({
    success: true,
    message: 'Project and its tasks were deleted',
    data: {
      id: project._id,
      deletedTaskCount: deleted.deletedCount,
    },
  });
});
