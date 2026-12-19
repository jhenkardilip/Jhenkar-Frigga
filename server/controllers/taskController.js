import Project from '../models/Project.js';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import escapeRegex from '../utils/escapeRegex.js';
import { OBJECT_ID_PATTERN } from '../middleware/validateObjectId.js';

const ALLOWED_SORT_FIELDS = ['dueDate', 'createdAt', 'title'];
const ALLOWED_SORT_ORDERS = ['asc', 'desc'];
const PROJECT_POPULATE = 'name status deadline';
const TASK_UPDATE_FIELDS = ['title', 'description', 'project', 'priority', 'status', 'dueDate'];

const queryString = (value) => (typeof value === 'string' ? value.trim() : '');

const getOwnedProjectOrThrow = async (projectId, userId) => {
  const project = await Project.exists({ _id: projectId, user: userId });

  if (!project) {
    throw new ApiError(400, 'Validation failed', {
      project: 'Selected project was not found',
    });
  }
};

/**
 * @route   POST /api/tasks
 * @access  Private
 */
export const createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description = '',
    project: projectId,
    priority = 'Medium',
    status = 'To Do',
    dueDate,
  } = req.body;

  await getOwnedProjectOrThrow(projectId, req.user._id);

  const task = await Task.create({
    user: req.user._id,
    project: projectId,
    title,
    description,
    priority,
    status,
    dueDate,
  });

  await task.populate('project', PROJECT_POPULATE);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
});

/**
 * @route   GET /api/tasks
 * @access  Private
 * @query   search, status, priority, project, sortBy, order
 */
export const getTasks = asyncHandler(async (req, res) => {
  const search = queryString(req.query.search);
  const status = queryString(req.query.status);
  const priority = queryString(req.query.priority);
  const project = queryString(req.query.project);
  const sortBy = queryString(req.query.sortBy) || 'createdAt';
  const order = queryString(req.query.order).toLowerCase() || 'desc';

  const filter = { user: req.user._id };

  if (status) {
    if (!TASK_STATUSES.includes(status)) {
      throw new ApiError(400, `Invalid status filter. Use one of: ${TASK_STATUSES.join(', ')}`);
    }
    filter.status = status;
  }

  if (priority) {
    if (!TASK_PRIORITIES.includes(priority)) {
      throw new ApiError(
        400,
        `Invalid priority filter. Use one of: ${TASK_PRIORITIES.join(', ')}`
      );
    }
    filter.priority = priority;
  }

  if (project) {
    if (!OBJECT_ID_PATTERN.test(project)) {
      throw new ApiError(400, 'Invalid project filter');
    }
    filter.project = project;
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  if (!ALLOWED_SORT_FIELDS.includes(sortBy)) {
    throw new ApiError(
      400,
      `Invalid sortBy option. Use one of: ${ALLOWED_SORT_FIELDS.join(', ')}`
    );
  }

  if (!ALLOWED_SORT_ORDERS.includes(order)) {
    throw new ApiError(400, `Invalid order option. Use one of: ${ALLOWED_SORT_ORDERS.join(', ')}`);
  }

  const sort = { [sortBy]: order === 'asc' ? 1 : -1 };

  if (sortBy !== 'createdAt') {
    sort.createdAt = -1;
  }
  sort._id = 1;

  const tasks = await Task.find(filter).sort(sort).populate('project', PROJECT_POPULATE);

  res.json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

/**
 * @route   GET /api/tasks/:id
 * @access  Private
 */
export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id }).populate(
    'project',
    PROJECT_POPULATE
  );

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.json({
    success: true,
    data: task,
  });
});

/**
 * @route   PUT /api/tasks/:id
 * @access  Private
 * @description Supports full and partial updates, including status-only changes.
 */
export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  const updates = {};

  for (const field of TASK_UPDATE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Provide at least one field to update');
  }

  if (updates.project !== undefined) {
    await getOwnedProjectOrThrow(updates.project, req.user._id);
  }

  Object.assign(task, updates);
  await task.save();
  await task.populate('project', PROJECT_POPULATE);

  res.json({
    success: true,
    message: 'Task updated successfully',
    data: task,
  });
});

/**
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.json({
    success: true,
    message: 'Task deleted successfully',
    data: { id: task._id },
  });
});
