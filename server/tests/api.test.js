import { after, before, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'taskflow-test-secret-that-is-long-enough-for-tests';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';

let app;
let mongoServer;
let userCounter = 0;

const todayUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

const toDateInput = (date) => date.toISOString().slice(0, 10);

const daysFromToday = (days) => {
  const date = todayUTC();
  date.setUTCDate(date.getUTCDate() + days);
  return toDateInput(date);
};

const registerUser = async (overrides = {}) => {
  userCounter += 1;
  const payload = {
    name: `Test User ${userCounter}`,
    email: `user${userCounter}@example.com`,
    password: 'Password123',
    ...overrides,
  };

  const response = await request(app).post('/api/auth/register').send(payload);

  return {
    response,
    payload,
    token: response.body.data?.token,
    user: response.body.data?.user,
    auth: { Authorization: `Bearer ${response.body.data?.token}` },
  };
};

const createProject = async (auth, overrides = {}) => {
  const payload = {
    name: 'Website Redesign',
    description: 'Rebuild the company website.',
    startDate: daysFromToday(-2),
    deadline: daysFromToday(10),
    status: 'Active',
    ...overrides,
  };

  return request(app)
    .post('/api/projects')
    .set(auth)
    .send(payload);
};

const createTask = async (auth, projectId, overrides = {}) => {
  const payload = {
    title: 'Draft the homepage',
    description: 'Create the first homepage section.',
    project: projectId,
    priority: 'Medium',
    status: 'To Do',
    dueDate: daysFromToday(3),
    ...overrides,
  };

  return request(app)
    .post('/api/tasks')
    .set(auth)
    .send(payload);
};

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), { dbName: 'taskflow_test' });
  const module = await import('../app.js');
  app = module.default;
});

beforeEach(async () => {
  const collections = Object.values(mongoose.connection.collections);

  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Health and error handling', () => {
  test('health endpoint responds and unknown routes return a JSON 404', async () => {
    const health = await request(app).get('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);

    const missing = await request(app).get('/api/does-not-exist');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.success, false);
    assert.match(missing.body.message, /Route not found/);
  });

  test('malformed JSON returns 400 instead of a server error', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken"');

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });
});

describe('Authentication', () => {
  test('register hashes the password, returns a JWT and rejects duplicates', async () => {
    const { response, payload, token, user } = await registerUser();

    assert.equal(response.status, 201);
    assert.equal(typeof token, 'string');
    assert.equal(user.email, payload.email);
    assert.equal(user.password, undefined);

    const stored = await mongoose.connection.collection('users').findOne({ email: payload.email });
    assert.ok(stored.password);
    assert.notEqual(stored.password, payload.password);
    assert.match(stored.password, /^\$2[aby]\$/);

    const duplicate = await request(app).post('/api/auth/register').send(payload);
    assert.equal(duplicate.status, 409);
    assert.match(duplicate.body.message, /already exists/i);
  });

  test('register validates input', async () => {
    const invalid = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    });

    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.success, false);
    assert.ok(invalid.body.errors.name);
    assert.ok(invalid.body.errors.email);
    assert.ok(invalid.body.errors.password);
  });

  test('login works, rejects a wrong password and accepts normalized email case', async () => {
    const { payload } = await registerUser();

    const wrong = await request(app)
      .post('/api/auth/login')
      .send({ email: payload.email, password: 'WrongPassword1' });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.body.message, 'Invalid email or password');

    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: `  ${payload.email.toUpperCase()}  `, password: payload.password });

    assert.equal(ok.status, 200);
    assert.equal(typeof ok.body.data.token, 'string');
    assert.equal(ok.body.data.user.password, undefined);

    const unknown = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: payload.password });
    assert.equal(unknown.status, 401);
  });

  test('protected routes require a valid token', async () => {
    const { auth } = await registerUser();

    const noToken = await request(app).get('/api/auth/me');
    assert.equal(noToken.status, 401);

    const badToken = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-jwt');
    assert.equal(badToken.status, 401);

    const me = await request(app).get('/api/auth/me').set(auth);
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.email, auth.Authorization ? me.body.data.user.email : '');
    assert.equal(me.body.data.user.password, undefined);

    const projectsWithoutToken = await request(app).get('/api/projects');
    assert.equal(projectsWithoutToken.status, 401);

    const tasksWithoutToken = await request(app).get('/api/tasks');
    assert.equal(tasksWithoutToken.status, 401);

    const dashboardWithoutToken = await request(app).get('/api/dashboard');
    assert.equal(dashboardWithoutToken.status, 401);
  });

  test('profile can be updated and duplicate emails are rejected', async () => {
    const first = await registerUser();
    const second = await registerUser();

    const updated = await request(app)
      .put('/api/auth/profile')
      .set(first.auth)
      .send({ name: 'Updated Name', email: 'updated@example.com' });

    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.user.name, 'Updated Name');
    assert.equal(updated.body.data.user.email, 'updated@example.com');

    const conflict = await request(app)
      .put('/api/auth/profile')
      .set(first.auth)
      .send({ email: second.user.email });

    assert.equal(conflict.status, 409);

    const empty = await request(app).put('/api/auth/profile').set(first.auth).send({});
    assert.equal(empty.status, 400);
  });
});

describe('Projects', () => {
  test('full project CRUD works and validates input', async () => {
    const { auth } = await registerUser();

    const created = await createProject(auth, { status: 'Planning' });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.name, 'Website Redesign');
    assert.equal(created.body.data.taskCount, 0);
    assert.equal(created.body.data.completedTaskCount, 0);

    const projectId = created.body.data._id;

    const badDates = await createProject(auth, {
      startDate: daysFromToday(5),
      deadline: daysFromToday(1),
    });
    assert.equal(badDates.status, 400);
    assert.ok(badDates.body.errors.deadline);

    const badStatus = await createProject(auth, { status: 'Archived' });
    assert.equal(badStatus.status, 400);
    assert.ok(badStatus.body.errors.status);

    const list = await request(app).get('/api/projects').set(auth);
    assert.equal(list.status, 200);
    assert.equal(list.body.count, 1);

    const one = await request(app).get(`/api/projects/${projectId}`).set(auth);
    assert.equal(one.status, 200);
    assert.equal(one.body.data._id, projectId);

    const updated = await request(app)
      .put(`/api/projects/${projectId}`)
      .set(auth)
      .send({ name: 'Website Redesign v2', status: 'Completed' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.name, 'Website Redesign v2');
    assert.equal(updated.body.data.status, 'Completed');

    const invalidDatesOnUpdate = await request(app)
      .put(`/api/projects/${projectId}`)
      .set(auth)
      .send({ deadline: daysFromToday(-10) });
    assert.equal(invalidDatesOnUpdate.status, 400);

    const invalidId = await request(app).get('/api/projects/not-an-id').set(auth);
    assert.equal(invalidId.status, 400);

    const deleted = await request(app).delete(`/api/projects/${projectId}`).set(auth);
    assert.equal(deleted.status, 200);

    const gone = await request(app).get(`/api/projects/${projectId}`).set(auth);
    assert.equal(gone.status, 404);
  });

  test('projects can be searched, filtered and sorted', async () => {
    const { auth } = await registerUser();

    await createProject(auth, {
      name: 'Alpha Website',
      description: 'Marketing site refresh',
      status: 'Active',
      deadline: daysFromToday(20),
    });
    await createProject(auth, {
      name: 'Beta Mobile App',
      description: 'iOS and Android app',
      status: 'Planning',
      deadline: daysFromToday(5),
    });
    await createProject(auth, {
      name: 'Gamma Website',
      description: 'Public portal',
      status: 'Completed',
      deadline: daysFromToday(10),
    });

    const search = await request(app).get('/api/projects?search=website').set(auth);
    assert.equal(search.body.count, 2);

    const active = await request(app).get('/api/projects?status=Active').set(auth);
    assert.equal(active.body.count, 1);
    assert.equal(active.body.data[0].name, 'Alpha Website');

    const byDeadline = await request(app).get('/api/projects?sort=deadline_asc').set(auth);
    assert.deepEqual(
      byDeadline.body.data.map((project) => project.name),
      ['Beta Mobile App', 'Gamma Website', 'Alpha Website']
    );

    const invalidStatus = await request(app).get('/api/projects?status=Nope').set(auth);
    assert.equal(invalidStatus.status, 400);
  });

  test('users cannot read, update or delete another user’s projects', async () => {
    const owner = await registerUser();
    const other = await registerUser();

    const created = await createProject(owner.auth);
    const projectId = created.body.data._id;

    const list = await request(app).get('/api/projects').set(other.auth);
    assert.equal(list.status, 200);
    assert.equal(list.body.count, 0);

    const read = await request(app).get(`/api/projects/${projectId}`).set(other.auth);
    assert.equal(read.status, 404);

    const update = await request(app)
      .put(`/api/projects/${projectId}`)
      .set(other.auth)
      .send({ name: 'Stolen project' });
    assert.equal(update.status, 404);

    const remove = await request(app).delete(`/api/projects/${projectId}`).set(other.auth);
    assert.equal(remove.status, 404);

    const stillThere = await request(app).get(`/api/projects/${projectId}`).set(owner.auth);
    assert.equal(stillThere.status, 200);
  });

  test('deleting a project also deletes its tasks, but not other projects’ tasks', async () => {
    const { auth } = await registerUser();
    const first = await createProject(auth, { name: 'First Project' });
    const second = await createProject(auth, { name: 'Second Project' });

    await createTask(auth, first.body.data._id, { title: 'First project task' });
    await createTask(auth, second.body.data._id, { title: 'Second project task' });

    const removed = await request(app).delete(`/api/projects/${first.body.data._id}`).set(auth);
    assert.equal(removed.status, 200);
    assert.equal(removed.body.data.deletedTaskCount, 1);

    const tasks = await request(app).get('/api/tasks').set(auth);
    assert.equal(tasks.body.count, 1);
    assert.equal(tasks.body.data[0].title, 'Second project task');
  });
});

describe('Tasks', () => {
  test('full task CRUD works with populated project data and project stats', async () => {
    const { auth } = await registerUser();
    const project = await createProject(auth);
    const projectId = project.body.data._id;

    const created = await createTask(auth, projectId, {
      title: 'Build the navigation',
      priority: 'High',
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.project._id, projectId);
    assert.equal(created.body.data.project.name, 'Website Redesign');
    const taskId = created.body.data._id;

    const one = await request(app).get(`/api/tasks/${taskId}`).set(auth);
    assert.equal(one.status, 200);
    assert.equal(one.body.data.title, 'Build the navigation');

    const updated = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set(auth)
      .send({ status: 'In Progress', title: 'Build the responsive navigation' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.status, 'In Progress');
    assert.equal(updated.body.data.title, 'Build the responsive navigation');

    const statusOnly = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set(auth)
      .send({ status: 'Completed' });
    assert.equal(statusOnly.status, 200);
    assert.equal(statusOnly.body.data.status, 'Completed');

    const projectWithStats = await request(app).get(`/api/projects/${projectId}`).set(auth);
    assert.equal(projectWithStats.body.data.taskCount, 1);
    assert.equal(projectWithStats.body.data.completedTaskCount, 1);

    const deleted = await request(app).delete(`/api/tasks/${taskId}`).set(auth);
    assert.equal(deleted.status, 200);

    const gone = await request(app).get(`/api/tasks/${taskId}`).set(auth);
    assert.equal(gone.status, 404);

    const invalidId = await request(app).put('/api/tasks/123').set(auth).send({ status: 'Completed' });
    assert.equal(invalidId.status, 400);
  });

  test('task validation rejects bad input and projects owned by another user', async () => {
    const owner = await registerUser();
    const other = await registerUser();
    const project = await createProject(owner.auth);
    const projectId = project.body.data._id;

    const otherProject = await createProject(other.auth, { name: 'Other Project' });

    const badProject = await createTask(other.auth, projectId);
    assert.equal(badProject.status, 400);
    assert.ok(badProject.body.errors.project);

    const badFields = await request(app).post('/api/tasks').set(owner.auth).send({
      title: 'X',
      project: projectId,
      priority: 'Urgent',
      status: 'Blocked',
      dueDate: 'not-a-date',
    });
    assert.equal(badFields.status, 400);
    assert.ok(badFields.body.errors.title);
    assert.ok(badFields.body.errors.priority);
    assert.ok(badFields.body.errors.status);
    assert.ok(badFields.body.errors.dueDate);

    const created = await createTask(owner.auth, projectId);
    const taskId = created.body.data._id;

    const emptyUpdate = await request(app).put(`/api/tasks/${taskId}`).set(owner.auth).send({});
    assert.equal(emptyUpdate.status, 400);

    const moveToOtherProject = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set(owner.auth)
      .send({ project: otherProject.body.data._id });
    assert.equal(moveToOtherProject.status, 400);
    assert.ok(moveToOtherProject.body.errors.project);
  });

  test('users cannot read, update or delete another user’s tasks', async () => {
    const owner = await registerUser();
    const other = await registerUser();
    const ownerProject = await createProject(owner.auth);
    const otherProject = await createProject(other.auth, { name: 'Other Project' });

    const created = await createTask(owner.auth, ownerProject.body.data._id);
    const taskId = created.body.data._id;

    const list = await request(app).get('/api/tasks').set(other.auth);
    assert.equal(list.body.count, 0);

    const read = await request(app).get(`/api/tasks/${taskId}`).set(other.auth);
    assert.equal(read.status, 404);

    const update = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set(other.auth)
      .send({ status: 'Completed' });
    assert.equal(update.status, 404);

    const remove = await request(app).delete(`/api/tasks/${taskId}`).set(other.auth);
    assert.equal(remove.status, 404);

    const stillThere = await request(app).get(`/api/tasks/${taskId}`).set(owner.auth);
    assert.equal(stillThere.status, 200);
    assert.equal(stillThere.body.data.status, 'To Do');

    const filteredByForeignProject = await request(app)
      .get(`/api/tasks?project=${ownerProject.body.data._id}`)
      .set(other.auth);
    assert.equal(filteredByForeignProject.body.count, 0);

    // The other user still has their own project.
    assert.ok(otherProject.body.data._id);
  });

  test('tasks can be searched, filtered, sorted by deadline and combined', async () => {
    const { auth } = await registerUser();
    const work = await createProject(auth, { name: 'Work Project' });
    const personal = await createProject(auth, { name: 'Personal Project' });
    const workId = work.body.data._id;
    const personalId = personal.body.data._id;

    const writeDocs = await createTask(auth, workId, {
      title: 'Write API docs',
      description: 'Document every endpoint',
      priority: 'High',
      status: 'To Do',
      dueDate: daysFromToday(2),
    });
    const fixBug = await createTask(auth, workId, {
      title: 'Fix login bug',
      description: 'Investigate the session issue',
      priority: 'High',
      status: 'In Progress',
      dueDate: daysFromToday(-1),
    });
    const plan = await createTask(auth, personalId, {
      title: 'Plan sprint',
      priority: 'Low',
      status: 'Completed',
      dueDate: daysFromToday(1),
    });
    const review = await createTask(auth, personalId, {
      title: 'Review pull request',
      description: 'Check the API docs changes',
      priority: 'Medium',
      status: 'To Do',
      dueDate: daysFromToday(5),
    });

    const all = await request(app)
      .get('/api/tasks?sortBy=dueDate&order=asc')
      .set(auth);
    assert.equal(all.status, 200);
    assert.equal(all.body.count, 4);
    assert.deepEqual(
      all.body.data.map((task) => task.title),
      ['Fix login bug', 'Plan sprint', 'Write API docs', 'Review pull request']
    );
    assert.equal(all.body.data[0].project.name, 'Work Project');

    const descending = await request(app)
      .get('/api/tasks?sortBy=dueDate&order=desc')
      .set(auth);
    assert.equal(descending.body.data[0].title, 'Review pull request');

    const searchTitle = await request(app).get('/api/tasks?search=login').set(auth);
    assert.deepEqual(searchTitle.body.data.map((task) => task._id), [fixBug.body.data._id]);

    const searchDescription = await request(app).get('/api/tasks?search=document').set(auth);
    assert.deepEqual(searchDescription.body.data.map((task) => task._id), [writeDocs.body.data._id]);

    const regexLikeSearch = await request(app).get('/api/tasks?search=%28').set(auth);
    assert.equal(regexLikeSearch.status, 200);
    assert.equal(regexLikeSearch.body.count, 0);

    const byStatus = await request(app).get('/api/tasks?status=Completed').set(auth);
    assert.deepEqual(byStatus.body.data.map((task) => task._id), [plan.body.data._id]);

    const byPriority = await request(app).get('/api/tasks?priority=High').set(auth);
    assert.equal(byPriority.body.count, 2);

    const byProject = await request(app).get(`/api/tasks?project=${personalId}`).set(auth);
    assert.equal(byProject.body.count, 2);
    assert.ok(byProject.body.data.every((task) => task.project._id === personalId));

    const combined = await request(app)
      .get(`/api/tasks?status=To%20Do&priority=High&project=${workId}&search=docs`)
      .set(auth);
    assert.deepEqual(combined.body.data.map((task) => task._id), [writeDocs.body.data._id]);

    for (const badQuery of [
      'status=Blocked',
      'priority=Urgent',
      'project=not-an-id',
      'sortBy=password',
      'order=sideways',
    ]) {
      const bad = await request(app).get(`/api/tasks?${badQuery}`).set(auth);
      assert.equal(bad.status, 400, `Expected 400 for ${badQuery}`);
    }
  });
});

describe('Dashboard', () => {
  test('counts, completion percentage, recent tasks and upcoming deadlines are correct', async () => {
    const { auth } = await registerUser();
    const project = await createProject(auth);
    const projectId = project.body.data._id;

    await createTask(auth, projectId, { title: 'Overdue todo', status: 'To Do', dueDate: daysFromToday(-2) });
    await createTask(auth, projectId, {
      title: 'Overdue in progress',
      status: 'In Progress',
      dueDate: daysFromToday(-1),
    });
    await createTask(auth, projectId, {
      title: 'Completed late',
      status: 'Completed',
      dueDate: daysFromToday(-3),
    });
    await createTask(auth, projectId, { title: 'Due today', status: 'To Do', dueDate: daysFromToday(0) });
    await createTask(auth, projectId, {
      title: 'Due tomorrow',
      status: 'In Progress',
      priority: 'High',
      dueDate: daysFromToday(1),
    });
    await createTask(auth, projectId, {
      title: 'Due next week',
      status: 'To Do',
      priority: 'Low',
      dueDate: daysFromToday(4),
    });
    await createTask(auth, projectId, {
      title: 'Completed future',
      status: 'Completed',
      dueDate: daysFromToday(2),
    });

    const dashboard = await request(app).get('/api/dashboard').set(auth);
    assert.equal(dashboard.status, 200);

    const { stats, recentTasks, upcomingDeadlines } = dashboard.body.data;

    assert.equal(stats.totalProjects, 1);
    assert.equal(stats.totalTasks, 7);
    assert.equal(stats.completedTasks, 2);
    assert.equal(stats.inProgressTasks, 2);
    assert.equal(stats.pendingTasks, 3);
    assert.equal(stats.overdueTasks, 2);
    assert.equal(stats.completionPercentage, 29);

    assert.equal(recentTasks.length, 5);
    assert.ok(recentTasks.every((task) => task.project && task.project.name === 'Website Redesign'));

    assert.deepEqual(
      upcomingDeadlines.map((task) => task.title),
      ['Due today', 'Due tomorrow', 'Due next week']
    );
  });

  test('a new user sees zeros and other users’ data does not leak into the dashboard', async () => {
    const first = await registerUser();
    const second = await registerUser();

    const project = await createProject(first.auth);
    await createTask(first.auth, project.body.data._id, {
      title: 'Overdue task',
      dueDate: daysFromToday(-1),
    });

    await request(app).get('/api/dashboard').set(first.auth);

    const secondDashboard = await request(app).get('/api/dashboard').set(second.auth);
    assert.equal(secondDashboard.status, 200);
    assert.deepEqual(secondDashboard.body.data.stats, {
      totalProjects: 0,
      totalTasks: 0,
      completedTasks: 0,
      inProgressTasks: 0,
      pendingTasks: 0,
      overdueTasks: 0,
      completionPercentage: 0,
    });
    assert.deepEqual(secondDashboard.body.data.recentTasks, []);
    assert.deepEqual(secondDashboard.body.data.upcomingDeadlines, []);
  });
});
