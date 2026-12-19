import { body } from 'express-validator';
import { PROJECT_STATUSES } from '../models/Project.js';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const EMAIL_PATTERN_MESSAGE = 'Please enter a valid email address';

const nameRule = (optional = false) => {
  let chain = body('name');
  if (optional) chain = chain.optional();

  return chain
    .exists({ checkFalsy: true })
    .withMessage('Name is required')
    .bail()
    .isString()
    .withMessage('Name must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Name must be between 2 and 60 characters');
};

const emailRule = (optional = false) => {
  let chain = body('email');
  if (optional) chain = chain.optional();

  return chain
    .exists({ checkFalsy: true })
    .withMessage('Email is required')
    .bail()
    .isString()
    .withMessage('Email must be text')
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage(EMAIL_PATTERN_MESSAGE);
};

const passwordRule = () =>
  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be text')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters')
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage('Password must include at least one letter')
    .bail()
    .matches(/\d/)
    .withMessage('Password must include at least one number');

const textFieldRule = (field, label, { min = 0, max, optional = true } = {}) => {
  let chain = body(field);
  if (optional) chain = chain.optional();

  chain = chain
    .isString()
    .withMessage(`${label} must be text`)
    .bail()
    .trim()
    .isLength({ min, max })
    .withMessage(
      min > 0
        ? `${label} must be between ${min} and ${max} characters`
        : `${label} cannot be more than ${max} characters`
    );

  return chain;
};

const dateRule = (field, label, optional = true) => {
  let chain = body(field);
  if (optional) chain = chain.optional();

  return chain
    .exists({ checkFalsy: true })
    .withMessage(`${label} is required`)
    .bail()
    .isISO8601({ strict: true })
    .withMessage(`${label} must be a valid date`)
    .bail()
    .toDate();
};

// ---------- Auth ----------

export const registerValidators = [nameRule(), emailRule(), passwordRule()];

export const loginValidators = [
  emailRule(),
  body('password')
    .exists({ checkFalsy: true })
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be text'),
];

export const profileValidators = [nameRule(true), emailRule(true)];

// ---------- Projects ----------

const projectStatusRule = (optional = true) => {
  let chain = body('status');
  if (optional) chain = chain.optional();

  return chain
    .isString()
    .withMessage('Status must be text')
    .bail()
    .isIn(PROJECT_STATUSES)
    .withMessage(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`);
};

export const createProjectValidators = [
  textFieldRule('name', 'Project name', { min: 2, max: 100, optional: false }),
  textFieldRule('description', 'Description', { max: 1000 }),
  dateRule('startDate', 'Start date', false),
  dateRule('deadline', 'Deadline', false),
  projectStatusRule(),
];

export const updateProjectValidators = [
  textFieldRule('name', 'Project name', { min: 2, max: 100 }),
  textFieldRule('description', 'Description', { max: 1000 }),
  dateRule('startDate', 'Start date'),
  dateRule('deadline', 'Deadline'),
  projectStatusRule(),
];

// ---------- Tasks ----------

const taskStatusRule = (optional = true) => {
  let chain = body('status');
  if (optional) chain = chain.optional();

  return chain
    .isString()
    .withMessage('Status must be text')
    .bail()
    .isIn(TASK_STATUSES)
    .withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`);
};

const priorityRule = () =>
  body('priority')
    .optional()
    .isString()
    .withMessage('Priority must be text')
    .bail()
    .isIn(TASK_PRIORITIES)
    .withMessage(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`);

const taskProjectRule = (optional = true) => {
  let chain = body('project');
  if (optional) chain = chain.optional();

  return chain
    .exists({ checkFalsy: true })
    .withMessage('Project is required')
    .bail()
    .isMongoId()
    .withMessage('Project must be a valid project ID');
};

export const createTaskValidators = [
  textFieldRule('title', 'Task title', { min: 2, max: 150, optional: false }),
  textFieldRule('description', 'Description', { max: 2000 }),
  taskProjectRule(false),
  priorityRule(),
  taskStatusRule(),
  dateRule('dueDate', 'Due date', false),
];

export const updateTaskValidators = [
  textFieldRule('title', 'Task title', { min: 2, max: 150 }),
  textFieldRule('description', 'Description', { max: 2000 }),
  taskProjectRule(),
  priorityRule(),
  taskStatusRule(),
  dateRule('dueDate', 'Due date'),
];
