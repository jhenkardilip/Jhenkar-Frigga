## AI-Assisted Development Using Code0

Code0 was used during the development process to analyse the TaskFlow codebase and understand its architecture.

### Activity 1: Application Architecture Analysis

**Objective:** Understand the existing project structure and the interaction between frontend, backend and database components.

**Work performed using Code0:**
- Analysed the React frontend structure and its components.
- Examined the Express backend architecture, routes and controllers.
- Reviewed MongoDB models for users, projects and tasks.
- Examined authentication and API communication.

**Outcome:** Gained an understanding of the application's architecture and identified areas requiring further review, including security and testing.

Additional implementation and manual testing were performed independently.


<!-- # TaskFlow – Project and Task Management System

TaskFlow is a full-stack MERN application for planning projects and tracking the tasks inside them. It has a React single-page frontend and an Express REST API backed by MongoDB through Mongoose. Every count, chart, list and table in the UI is loaded from MongoDB through the API. There is no mock data.

The application was built for a technical assessment and includes authentication, project CRUD, task CRUD, task search and filters, a live dashboard, a profile page, integration tests, and setup instructions for local MongoDB and MongoDB Atlas.

---

## Table of contents

1. [Features](#features)
2. [Technology stack](#technology-stack)
3. [Project structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Quick start](#quick-start)
6. [MongoDB Atlas setup](#mongodb-atlas-setup)
7. [Environment variables](#environment-variables)
8. [Available scripts](#available-scripts)
9. [API documentation](#api-documentation)
10. [Data models and business rules](#data-models-and-business-rules)
11. [Security and validation](#security-and-validation)
12. [Frontend overview](#frontend-overview)
13. [Automated tests](#automated-tests)
14. [Verification](#verification)
15. [Troubleshooting](#troubleshooting)
16. [Known limitations and next steps](#known-limitations-and-next-steps)

---

## Features

### Authentication and accounts

- Register with name, email and password.
- Login and logout.
- Passwords hashed with bcrypt before they are stored.
- JWT-based sessions. The token is sent as `Authorization: Bearer <token>`.
- Protected frontend routes and protected API endpoints.
- Session restore on page reload through `GET /api/auth/me`.
- Users can only read or change their own projects, tasks and dashboard data.
- Profile page with workspace statistics and editable name and email.

### Dashboard

- Total projects.
- Total tasks.
- Completed tasks.
- Pending tasks (`To Do`).
- In-progress tasks.
- Overdue tasks.
- Task completion percentage with a progress ring and bar.
- The five most recent tasks.
- The five nearest upcoming deadlines.
- Loading, error and empty states.

### Project management

- Create, view, edit and delete projects.
- List and detail views.
- Search projects, filter by status and sort by newest, oldest, name or deadline.
- Task count, completed count and progress for each project.
- Deleting a project also deletes its tasks.

Project fields: name, description, start date, deadline and status (`Planning`, `Active`, `Completed`).

### Task management

- Create, view, edit and delete tasks.
- Change task status directly from the task list.
- Full task form with title, description, project, priority, status and due date.
- Search by title or description.
- Filter by status, priority and project.
- Sort by deadline (earliest or latest), newest created or title.
- Overdue tasks are highlighted in red in the table and in the mobile cards.
- Filters combine with each other. For example, status + priority + project + search.
- Empty-state messages explain when no tasks exist or when filters return no results.

Task fields: title, description, project, priority (`Low`, `Medium`, `High`), status (`To Do`, `In Progress`, `Completed`) and due date.

### Frontend design

- Clean white and light-grey SaaS dashboard theme with a single blue accent colour.
- Fixed sidebar navigation and top navigation bar on desktop.
- Collapsible off-canvas sidebar on mobile and tablet.
- Responsive dashboard cards, project cards, task table and mobile task cards.
- Reusable components for forms, modals, confirm dialogs, badges, alerts, empty states and loading states.
- Toast notifications for create, update, delete, profile and logout actions.
- No decorative gradients and no unnecessary animations.

---

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router 7, Vite 6, Axios, lucide-react, plain CSS |
| Backend | Node.js, Express 4, Mongoose 9 |
| Database | MongoDB (local MongoDB or MongoDB Atlas) |
| Authentication | JSON Web Tokens (`jsonwebtoken`) and `bcrypt` |
| Validation | `express-validator` and Mongoose schema validation |
| Security middleware | `helmet`, `cors` with an origin allowlist |
| Tests | Node.js built-in test runner, Supertest, `mongodb-memory-server` |
| Configuration | `dotenv`, `.env.example` files |

No Firebase, Supabase, PostgreSQL or alternative backend is used. Browser `localStorage` holds only the JWT; it is not used as a database.

---

## Project structure

```text
taskflow/
├── client/                         # React frontend (Vite)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       │   ├── AuthLayout.jsx
│       │   ├── ConfirmDialog.jsx
│       │   ├── EmptyState.jsx
│       │   ├── ErrorAlert.jsx
│       │   ├── FormField.jsx
│       │   ├── Layout.jsx
│       │   ├── LoadingState.jsx
│       │   ├── Modal.jsx
│       │   ├── ProjectDetailsModal.jsx
│       │   ├── ProjectFormModal.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── Sidebar.jsx
│       │   ├── StatCard.jsx
│       │   ├── StatusBadge.jsx
│       │   ├── TaskFormModal.jsx
│       │   ├── TaskTable.jsx
│       │   └── Topbar.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ToastContext.jsx
│       ├── hooks/
│       │   ├── useAuth.js
│       │   ├── useDebounce.js
│       │   └── useToast.js
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Login.jsx
│       │   ├── NotFound.jsx
│       │   ├── Profile.jsx
│       │   ├── Projects.jsx
│       │   ├── Register.jsx
│       │   └── Tasks.jsx
│       ├── services/
│       │   ├── api.js
│       │   ├── authService.js
│       │   ├── dashboardService.js
│       │   ├── projectService.js
│       │   └── taskService.js
│       ├── utils/
│       │   ├── constants.js
│       │   └── format.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
│
├── server/                         # Express REST API
│   ├── .env.example
│   ├── app.js                      # Express app (routes + middleware), exported for tests
│   ├── server.js                   # Env checks, database connection, HTTP listener
│   ├── package.json
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── projectController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── validate.js
│   │   ├── validateObjectId.js
│   │   └── validators.js
│   ├── models/
│   │   ├── Project.js
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   ├── tests/
│   │   └── api.test.js
│   └── utils/
│       ├── ApiError.js
│       ├── asyncHandler.js
│       ├── dates.js
│       ├── escapeRegex.js
│       └── generateToken.js
│
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js 20.19 or newer** (tested with Node.js 22.14.0). React Router 7 and Mongoose 9 require Node.js 20+.
- **npm** (tested with npm 11).
- **MongoDB**:
  - a local MongoDB server reachable at `mongodb://127.0.0.1:27017`, or
  - a free MongoDB Atlas cluster.
- A modern browser.
- No Docker is required.

---

## Quick start

Open two terminals: one for the backend and one for the frontend.

### 1. Start the backend

```bash
cd server
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
```

Generate a strong JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check it with:

```bash
curl http://localhost:5000/api/health
```

Expected response:

```json
{ "success": true, "message": "TaskFlow API is running" }
```

`npm run dev` uses Node's built-in `--watch` flag. Use `npm start` to run without watching files.

### 2. Start the frontend

```bash
cd client
npm install
cp .env.example .env.local  # optional for the default local setup
npm run dev
```

Open `http://localhost:5173`.

During development, Vite proxies `/api` requests to `http://127.0.0.1:5000`. You do not need to set `VITE_API_URL` for the default local setup.

### 3. Use the app

1. Open `http://localhost:5173/register` and create an account.
2. Create a project on the **Projects** page.
3. Create tasks on the **Tasks** page and assign them to a project.
4. Update task status from the status dropdown in the task list.
5. Return to **Dashboard** to see counts, completion percentage, recent tasks and upcoming deadlines.

### Default ports

| Service | URL |
| --- | --- |
| Express API | `http://localhost:5000` |
| Vite frontend | `http://localhost:5173` |

### If port 5000 is already in use

Change the API port in `server/.env`:

```env
PORT=5100
```

Then point the Vite proxy at the new port by creating `client/.env.local`:

```env
VITE_API_PROXY=http://127.0.0.1:5100
```

Restart both servers.

> **Note for this workspace:** port 5000 is already occupied by a Windows system service on this computer. The local, git-ignored `server/.env` therefore uses `PORT=5100`, and the git-ignored `client/.env.local` sets `VITE_API_PROXY=http://127.0.0.1:5100`. The committed examples keep the standard port 5000.

---

## MongoDB Atlas setup

You can use MongoDB Atlas instead of a local MongoDB server.

1. Sign in or create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Create a new project, then click **Create cluster** and choose the free **M0** tier. Select a cloud provider and region close to you.
3. In **Database Access**, click **Add New Database User**:
   - Authentication method: **Password**.
   - Choose a username and a strong password.
   - Give the user read and write access to any database (or create a user for the `taskflow` database only).
4. In **Network Access**, click **Add IP Address**:
   - Add your current IP address for personal development.
   - For a hosted demo where the server IP changes, `0.0.0.0/0` allows connections from anywhere. Do not use this for production data.
5. Open your cluster and click **Connect**.
6. Choose **Drivers** and select **Node.js**. Copy the connection string. It looks like this:

   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```

7. Add a database name after the host and before the query string, for example `taskflow`:

   ```text
   mongodb+srv://taskflow_user:YourPassword@cluster0.abcde.mongodb.net/taskflow?retryWrites=true&w=majority
   ```

8. Replace `<username>` and `<password>` with your database user credentials. If the password contains special characters such as `@`, `:`, `/` or `#`, URL-encode them first (for example, `@` becomes `%40`).
9. Put the connection string in `server/.env`:

   ```env
   MONGO_URI=mongodb+srv://taskflow_user:YourPassword@cluster0.abcde.mongodb.net/taskflow?retryWrites=true&w=majority
   ```

10. Restart the backend. The console should show a message like:

    ```text
    MongoDB connected: cluster0-shard-00-00.abcde.mongodb.net/taskflow
    ```

11. Register a new account and create a project. MongoDB creates the `users`, `projects` and `tasks` collections automatically on the first write. Mongoose creates the indexes defined in the models.

No manual schema migration or seed script is needed. Each user sees only their own data.

### Local MongoDB alternative

If MongoDB is installed and running locally, keep the default URI:

```env
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
```

If your MongoDB runs on another host or port, update that URI.

---

## Environment variables

### Backend (`server/.env`)

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port for the Express API |
| `NODE_ENV` | No | `development` | Set to `production` for deployed environments; hides internal 500 error messages |
| `MONGO_URI` | Yes | – | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | Yes | – | Secret used to sign and verify JWTs. Use a long random value |
| `JWT_EXPIRES_IN` | No | `7d` | JWT lifetime, using the `jsonwebtoken` `expiresIn` format |
| `CLIENT_URL` | No | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated list of frontend origins allowed by CORS |

Copy `server/.env.example` to `server/.env`. Never commit `.env`.

### Frontend (`client/.env.local` / deployment environment)

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | empty | Full API base URL, for example `https://api.example.com/api`. When empty, Axios uses `/api` (the Vite proxy in development) |
| `VITE_API_PROXY` | No | `http://127.0.0.1:5000` | Target used by the Vite development proxy for `/api`. Change this if the backend uses another port |

Copy `client/.env.example` to `client/.env.local` only when you need to change these values.

For a deployed frontend and API on different origins:

```env
# client build environment
VITE_API_URL=https://your-taskflow-api.example.com/api
```

Also add the frontend origin to `CLIENT_URL` on the backend.

---

## Available scripts

### Backend (`server/`)

| Command | Description |
| --- | --- |
| `npm start` | Start the API with Node.js |
| `npm run dev` | Start the API with Node's file watcher (`node --watch`) |
| `npm test` | Run the integration test suite |

### Frontend (`client/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on `http://127.0.0.1:5173` |
| `npm run build` | Create a production build in `client/dist` |
| `npm run preview` | Preview the production build locally |

To serve the production build from a static host, run `npm run build` and deploy the `client/dist` folder. Set `VITE_API_URL` before building if the API is on another origin.

---

## API documentation

### Base URL

```text
http://localhost:5000/api
```

All request and response bodies are JSON. Send `Content-Type: application/json` for requests with a body.

### Authentication header

Protected endpoints require:

```http
Authorization: Bearer <JWT>
```

The token is returned by register and login.

### Response format

Success:

```json
{
  "success": true,
  "data": {}
}
```

Some responses also include `message` and `count`.

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": "Please enter a valid email address"
  }
}
```

`errors` is included only when validation or schema errors apply to specific fields.

### Status codes

| Code | Meaning |
| --- | --- |
| `200 OK` | Request succeeded |
| `201 Created` | Resource created |
| `400 Bad Request` | Invalid input, invalid MongoDB ID, invalid query parameter, end date before start date, or no fields to update |
| `401 Unauthorized` | Missing, invalid or expired token, or wrong login credentials |
| `403 Forbidden` | Request origin is not allowed by CORS |
| `404 Not Found` | Resource does not exist or does not belong to the current user; also unknown routes |
| `409 Conflict` | Duplicate registration email or duplicate profile email |
| `413 Payload Too Large` | Request body is larger than 1 MB |
| `500 Internal Server Error` | Unexpected server error; details are hidden in production |

### Endpoint summary

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Create an account |
| `POST` | `/api/auth/login` | Public | Log in |
| `GET` | `/api/auth/me` | Private | Get the current user |
| `PUT` | `/api/auth/profile` | Private | Update current user's name/email |
| `POST` | `/api/projects` | Private | Create a project |
| `GET` | `/api/projects` | Private | List own projects |
| `GET` | `/api/projects/:id` | Private | Get one own project |
| `PUT` | `/api/projects/:id` | Private | Update one own project |
| `DELETE` | `/api/projects/:id` | Private | Delete one own project and its tasks |
| `POST` | `/api/tasks` | Private | Create a task |
| `GET` | `/api/tasks` | Private | List own tasks with filters and sorting |
| `GET` | `/api/tasks/:id` | Private | Get one own task |
| `PUT` | `/api/tasks/:id` | Private | Update one own task, including status-only updates |
| `DELETE` | `/api/tasks/:id` | Private | Delete one own task |
| `GET` | `/api/dashboard` | Private | Get dashboard totals and lists |

All `:id` parameters must be 24-character MongoDB ObjectIds. An invalid ID returns `400`.

---

### Authentication endpoints

#### `POST /api/auth/register`

Request:

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "Password123"
}
```

Validation rules:

- `name`: 2–60 characters after trimming.
- `email`: valid email address. It is trimmed and converted to lowercase.
- `password`: 8–72 characters, with at least one letter and one number.

Success `201`:

```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "_id": "6753f0c2a1b2c3d4e5f60718",
      "name": "Alex Morgan",
      "email": "alex@example.com",
      "createdAt": "2026-12-19T09:00:00.000Z",
      "updatedAt": "2026-12-19T09:00:00.000Z"
    },
    "token": "<jwt>"
  }
}
```

Errors:

- `400` validation failure.
- `409` an account with this email already exists.

#### `POST /api/auth/login`

Request:

```json
{
  "email": "alex@example.com",
  "password": "Password123"
}
```

Success `200`:

```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "user": {
      "_id": "6753f0c2a1b2c3d4e5f60718",
      "name": "Alex Morgan",
      "email": "alex@example.com",
      "createdAt": "2026-12-19T09:00:00.000Z",
      "updatedAt": "2026-12-19T09:00:00.000Z"
    },
    "token": "<jwt>"
  }
}
```

Errors:

- `400` missing or malformed email/password.
- `401` invalid email or password. The same message is used for an unknown email and a wrong password.

#### `GET /api/auth/me`

Requires `Authorization: Bearer <token>`.

Success `200`:

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "6753f0c2a1b2c3d4e5f60718",
      "name": "Alex Morgan",
      "email": "alex@example.com",
      "createdAt": "2026-12-19T09:00:00.000Z",
      "updatedAt": "2026-12-19T09:00:00.000Z"
    }
  }
}
```

Errors: `401` when the token is missing, invalid, expired, or belongs to a deleted user.

#### `PUT /api/auth/profile` (extra endpoint used by the profile page)

Requires authentication.

Request (at least one field):

```json
{
  "name": "Alex Morgan",
  "email": "alex.new@example.com"
}
```

Success `200`: `{ "success": true, "message": "Profile updated successfully", "data": { "user": { ... } } }`

Errors:

- `400` validation failure or no fields provided.
- `409` the new email is already used by another account.

---

### Project endpoints

All project endpoints require a valid JWT. Every query is limited to `user: req.user._id`. Requesting another user's project returns `404`.

#### `POST /api/projects`

Request:

```json
{
  "name": "Website Redesign",
  "description": "Rebuild the marketing site with a new design system.",
  "startDate": "2026-12-19",
  "deadline": "2027-01-15",
  "status": "Active"
}
```

Fields:

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string | Required, 2–100 characters |
| `description` | string | Optional, maximum 1000 characters, defaults to `""` |
| `startDate` | date | Required, valid ISO date |
| `deadline` | date | Required, valid ISO date, must be on or after `startDate` |
| `status` | string | Optional, one of `Planning`, `Active`, `Completed`; defaults to `Planning` |

Success `201`:

```json
{
  "success": true,
  "message": "Project created successfully",
  "data": {
    "_id": "6753f1a2a1b2c3d4e5f60720",
    "user": "6753f0c2a1b2c3d4e5f60718",
    "name": "Website Redesign",
    "description": "Rebuild the marketing site with a new design system.",
    "startDate": "2026-12-19T00:00:00.000Z",
    "deadline": "2027-01-15T00:00:00.000Z",
    "status": "Active",
    "taskCount": 0,
    "completedTaskCount": 0,
    "createdAt": "2026-12-19T09:05:00.000Z",
    "updatedAt": "2026-12-19T09:05:00.000Z"
  }
}
```

Errors: `400` validation failure or deadline before start date.

#### `GET /api/projects`

Query parameters (all optional):

| Parameter | Values | Default |
| --- | --- | --- |
| `search` | Text matched against project name and description, case-insensitive | – |
| `status` | `Planning`, `Active`, `Completed` | All |
| `sort` | `newest`, `oldest`, `name_asc`, `name_desc`, `deadline_asc`, `deadline_desc` | `newest` |

Example: `GET /api/projects?search=website&status=Active&sort=deadline_asc`

Success `200`:

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "6753f1a2a1b2c3d4e5f60720",
      "name": "Website Redesign",
      "status": "Active",
      "taskCount": 6,
      "completedTaskCount": 1,
      "...": "other project fields"
    }
  ]
}
```

Invalid `status` or `sort` returns `400`.

#### `GET /api/projects/:id`

Success `200`: `{ "success": true, "data": { ...project, "taskCount": 6, "completedTaskCount": 1 } }`

Errors: `400` invalid ID, `404` not found or owned by another user.

#### `PUT /api/projects/:id`

Updates one or more project fields. Send any subset of `name`, `description`, `startDate`, `deadline`, `status`.

Request:

```json
{
  "name": "Website Redesign v2",
  "status": "Completed"
}
```

The combined start date and deadline must still be valid. For example, moving the deadline before the existing start date returns `400`.

Success `200`:

```json
{
  "success": true,
  "message": "Project updated successfully",
  "data": {
    "_id": "6753f1a2a1b2c3d4e5f60720",
    "name": "Website Redesign v2",
    "status": "Completed",
    "taskCount": 6,
    "completedTaskCount": 6
  }
}
```

Errors: `400` validation failure, invalid ID, or no fields; `404` not found or not owned.

#### `DELETE /api/projects/:id`

Deletes the project and all tasks that belong to it.

Success `200`:

```json
{
  "success": true,
  "message": "Project and its tasks were deleted",
  "data": {
    "id": "6753f1a2a1b2c3d4e5f60720",
    "deletedTaskCount": 6
  }
}
```

Errors: `400` invalid ID, `404` not found or not owned.

---

### Task endpoints

All task endpoints require a valid JWT. Every query is limited to the current user. Each returned task includes its project as a populated object: `project: { _id, name, status, deadline }`.

#### `POST /api/tasks`

Request:

```json
{
  "title": "Write pricing page copy",
  "description": "Draft plan names, feature bullets and FAQ answers.",
  "project": "6753f1a2a1b2c3d4e5f60720",
  "priority": "High",
  "status": "To Do",
  "dueDate": "2026-12-24"
}
```

Fields:

| Field | Type | Rules |
| --- | --- | --- |
| `title` | string | Required, 2–150 characters |
| `description` | string | Optional, maximum 2000 characters, defaults to `""` |
| `project` | ObjectId | Required, must be a valid project owned by the current user |
| `priority` | string | Optional, `Low`, `Medium`, `High`; defaults to `Medium` |
| `status` | string | Optional, `To Do`, `In Progress`, `Completed`; defaults to `To Do` |
| `dueDate` | date | Required, valid ISO date |

Success `201`:

```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "6753f2b3a1b2c3d4e5f60730",
    "user": "6753f0c2a1b2c3d4e5f60718",
    "title": "Write pricing page copy",
    "description": "Draft plan names, feature bullets and FAQ answers.",
    "project": {
      "_id": "6753f1a2a1b2c3d4e5f60720",
      "name": "Website Redesign",
      "status": "Active",
      "deadline": "2027-01-15T00:00:00.000Z"
    },
    "priority": "High",
    "status": "To Do",
    "dueDate": "2026-12-24T00:00:00.000Z",
    "createdAt": "2026-12-19T09:10:00.000Z",
    "updatedAt": "2026-12-19T09:10:00.000Z"
  }
}
```

Errors: `400` validation failure or a project that does not exist or belongs to another user.

#### `GET /api/tasks`

Query parameters (all optional, and they can be combined):

| Parameter | Values | Default |
| --- | --- | --- |
| `search` | Text matched against task title and description, case-insensitive | – |
| `status` | `To Do`, `In Progress`, `Completed` | All |
| `priority` | `Low`, `Medium`, `High` | All |
| `project` | A 24-character project ID | All |
| `sortBy` | `dueDate`, `createdAt`, `title` | `createdAt` |
| `order` | `asc`, `desc` | `desc` |

Examples:

```text
GET /api/tasks?sortBy=dueDate&order=asc
GET /api/tasks?status=In%20Progress&priority=High
GET /api/tasks?project=6753f1a2a1b2c3d4e5f60720&search=pricing
GET /api/tasks?sortBy=title&order=asc
```

Success `200`:

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "6753f2b3a1b2c3d4e5f60730",
      "title": "Write pricing page copy",
      "priority": "High",
      "status": "To Do",
      "dueDate": "2026-12-24T00:00:00.000Z",
      "project": {
        "_id": "6753f1a2a1b2c3d4e5f60720",
        "name": "Website Redesign",
        "status": "Active",
        "deadline": "2027-01-15T00:00:00.000Z"
      }
    }
  ]
}
```

Invalid `status`, `priority`, `project`, `sortBy` or `order` returns `400`.

#### `GET /api/tasks/:id`

Success `200`: `{ "success": true, "data": { ...task, "project": { ... } } }`

Errors: `400` invalid ID, `404` not found or not owned.

#### `PUT /api/tasks/:id`

Updates one or more task fields. Send any subset of `title`, `description`, `project`, `priority`, `status`, `dueDate`. A status-only body is valid:

```json
{
  "status": "Completed"
}
```

A full edit body may include every field:

```json
{
  "title": "Write pricing page copy",
  "description": "Updated copy brief.",
  "project": "6753f1a2a1b2c3d4e5f60720",
  "priority": "Medium",
  "status": "In Progress",
  "dueDate": "2026-12-24"
}
```

Success `200`: `{ "success": true, "message": "Task updated successfully", "data": { ...updated task with populated project } }`

Errors:

- `400` validation failure, invalid ID, empty body, or a new project that does not exist or is not owned.
- `404` task not found or not owned.

#### `DELETE /api/tasks/:id`

Success `200`:

```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": { "id": "6753f2b3a1b2c3d4e5f60730" }
}
```

Errors: `400` invalid ID, `404` not found or not owned.

---

### Dashboard endpoint

#### `GET /api/dashboard`

Requires authentication. Returns totals for the current user only.

Success `200`:

```json
{
  "success": true,
  "data": {
    "stats": {
      "totalProjects": 2,
      "totalTasks": 10,
      "completedTasks": 3,
      "inProgressTasks": 3,
      "pendingTasks": 4,
      "overdueTasks": 2,
      "completionPercentage": 30
    },
    "recentTasks": [
      {
        "_id": "6753f2b3a1b2c3d4e5f60730",
        "title": "Run beta feedback session",
        "status": "Completed",
        "priority": "Medium",
        "dueDate": "2026-12-19T00:00:00.000Z",
        "project": {
          "_id": "6753f1a2a1b2c3d4e5f60720",
          "name": "Mobile App Launch",
          "status": "Active",
          "deadline": "2027-01-09T00:00:00.000Z"
        }
      }
    ],
    "upcomingDeadlines": [
      {
        "_id": "6753f3c4a1b2c3d4e5f60740",
        "title": "Review accessibility audit",
        "status": "To Do",
        "priority": "Medium",
        "dueDate": "2026-12-20T00:00:00.000Z",
        "project": {
          "_id": "6753f1a2a1b2c3d4e5f60720",
          "name": "Website Redesign",
          "status": "Active",
          "deadline": "2027-01-15T00:00:00.000Z"
        }
      }
    ]
  }
}
```

Rules:

- `pendingTasks` counts tasks with status `To Do`.
- `overdueTasks` counts incomplete tasks (`To Do` or `In Progress`) whose due date is before the start of today in UTC.
- `completionPercentage` is `Math.round(completedTasks / totalTasks * 100)`, or `0` when there are no tasks.
- `recentTasks`: five newest tasks by creation time.
- `upcomingDeadlines`: five incomplete tasks due today or later, sorted by nearest due date.

---

### Quick curl example

```bash
# Register and save the token (requires jq)
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex Morgan","email":"alex@example.com","password":"Password123"}' \
  | jq -r '.data.token')

# Create a project
curl -s -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Website Redesign","description":"Marketing site rebuild","startDate":"2026-12-19","deadline":"2027-01-15","status":"Active"}'

# View dashboard
curl -s http://localhost:5000/api/dashboard -H "Authorization: Bearer $TOKEN"
```

---

## Data models and business rules

### User

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, trimmed, 2–60 characters |
| `email` | String | Required, unique, lowercase, trimmed, basic email pattern |
| `password` | String | Required, bcrypt hash, excluded from queries by default (`select: false`) |
| `createdAt`, `updatedAt` | Date | Added by Mongoose timestamps |

### Project

| Field | Type | Notes |
| --- | --- | --- |
| `user` | ObjectId → User | Required, indexed; owner of the project |
| `name` | String | Required, trimmed, 2–100 characters |
| `description` | String | Trimmed, maximum 1000 characters, default `""` |
| `startDate` | Date | Required |
| `deadline` | Date | Required, must be on or after `startDate` |
| `status` | String | `Planning`, `Active`, `Completed`; default `Planning` |
| `createdAt`, `updatedAt` | Date | Added by Mongoose timestamps |

Responses also include computed fields `taskCount` and `completedTaskCount`. These are calculated from the `tasks` collection at request time; they are not stored on the project document.

### Task

| Field | Type | Notes |
| --- | --- | --- |
| `user` | ObjectId → User | Required, indexed; owner of the task |
| `project` | ObjectId → Project | Required, indexed; must belong to the same user |
| `title` | String | Required, trimmed, 2–150 characters |
| `description` | String | Trimmed, maximum 2000 characters, default `""` |
| `priority` | String | `Low`, `Medium`, `High`; default `Medium` |
| `status` | String | `To Do`, `In Progress`, `Completed`; default `To Do` |
| `dueDate` | Date | Required |
| `createdAt`, `updatedAt` | Date | Added by Mongoose timestamps |

### Date and overdue rules

- Date-only values such as `2026-12-19` are stored as UTC midnight (`2026-12-19T00:00:00.000Z`).
- The start of today is calculated in UTC in both the backend and frontend.
- A task is **overdue** when:
  - its status is not `Completed`, and
  - its due date is before the start of today in UTC.
- A task due today is not overdue until the next UTC day.
- Completed tasks are never overdue.
- The frontend formats stored dates in UTC, so date-only values display on the intended day in every time zone.
- Completed tasks with a past due date show text such as “Completed 4 days late” instead of an overdue warning.
- Because dates are day-level, `startDate`, `deadline` and `dueDate` do not store a time of day.

### Ownership and cascade rules

- Each project and task stores its owner in `user`.
- All project, task and dashboard queries filter by `req.user._id`.
- A project or task owned by another user behaves as “not found” (`404`) and cannot be read, changed or deleted.
- A task cannot reference another user's project; create and update return `400` with an error on the `project` field.
- Deleting a project deletes all tasks that belong to that project. Tasks in other projects are not touched.

---

## Security and validation

- **Password hashing:** bcrypt with 10 salt rounds in a Mongoose `pre('save')` hook. Hashing runs only when the password field is new or changed.
- **JWT:** signed with `JWT_SECRET`, expires according to `JWT_EXPIRES_IN` (default `7d`), and stores only the user ID in the payload.
- **Authentication middleware:** every protected route uses `protect`. It verifies the token, loads the user from MongoDB, and rejects missing, invalid, expired or orphaned sessions with `401`.
- **Authorization:** controllers scope every database query to the current user. There is no client-supplied `userId`.
- **Input validation:** `express-validator` validates and sanitizes bodies before controllers run. Mongoose schemas also validate enums, lengths and date order. Unknown fields are not applied.
- **MongoDB IDs:** route IDs and the task project filter are checked with a 24-character hex ObjectId pattern before use. Mongoose cast errors are also handled centrally.
- **Duplicate registration:** checked before creation and also caught from MongoDB duplicate-key errors (`11000`) for race conditions.
- **Search safety:** user search text is escaped before being used in a regular expression, so characters such as `(` or `.*` are treated as plain text.
- **Central error handling:** `server/middleware/errorMiddleware.js` converts known errors into JSON with the correct status code. Unexpected `500` errors are logged on the server and return a generic message in production.
- **Security headers:** `helmet` is enabled. `x-powered-by` is disabled.
- **CORS:** only origins listed in `CLIENT_URL` are allowed. Requests without an `Origin` header (curl, Postman, server-to-server) are allowed.
- **Request size:** JSON bodies are limited to 1 MB.
- **Password exposure:** the User model excludes `password` from queries by default and removes it from JSON output. Login explicitly selects it only for the bcrypt comparison.
- **Secrets:** `MONGO_URI` and `JWT_SECRET` live in environment variables. `.env` files are ignored by Git and `.env.example` files contain placeholder values only.
- **Browser storage:** only the JWT is stored in `localStorage`. See [Known limitations](#known-limitations-and-next-steps) for the trade-off.

---

## Frontend overview

### Routes

| Route | Access | Page |
| --- | --- | --- |
| `/login` | Public only | Login form |
| `/register` | Public only | Registration form |
| `/dashboard` | Protected | Dashboard overview |
| `/projects` | Protected | Project list and CRUD modals |
| `/tasks` | Protected | Task list, filters and CRUD modals |
| `/profile` | Protected | Account details, profile form, workspace stats |
| `/` | Public | Redirects to `/dashboard`, then to `/login` if needed |
| `*` | Public | Not-found page |

- `ProtectedRoute` shows a loader while the saved session is restored, then redirects unauthenticated users to `/login` and remembers the page they wanted.
- `PublicOnlyRoute` redirects logged-in users away from login and register.
- `/projects?new=1` and `/tasks?new=1` open the create dialog automatically. These links are used by the dashboard shortcuts and the “create a project first” notice.
- `/tasks?project=<id>` pre-selects the project filter. The “View tasks” action in project details uses this route.

### State and API communication

- `src/services/api.js` creates one Axios instance. A request interceptor adds the JWT. A response interceptor clears the token and notifies `AuthContext` when a protected request returns `401`.
- Feature services (`authService`, `projectService`, `taskService`, `dashboardService`) wrap the REST endpoints and return `response.data.data`.
- `AuthContext` holds the current user and exposes `login`, `register`, `logout`, `updateProfile` and `initializing`.
- `ToastContext` shows dismissible success, error and info messages.
- Search inputs use the `useDebounce` hook (350 ms) before calling the API.
- Project and task lists track request IDs, so an older slow response cannot overwrite the result of a newer filter.
- Task status changes are optimistically shown, then confirmed against the API. The previous status is restored if the request fails.

### Reusable components

`StatCard`, `StatusBadge` / `PriorityBadge`, `Modal`, `ConfirmDialog`, `FormField`, `ErrorAlert`, `EmptyState`, `LoadingState` / `Spinner` / `PageLoader`, `ProjectFormModal`, `ProjectDetailsModal`, `TaskFormModal`, `TaskTable`, `Sidebar`, `Topbar`, `Layout`, `AuthLayout` and `ProtectedRoute`.

### Loading, empty and error states

- Initial page loads show a spinner with a label.
- Background refreshes keep the current list visible with a subtle “Updating…” indicator.
- Empty lists show a message and a useful action (create the first item or clear filters).
- Failed loads show an error alert with a retry button.
- Forms show inline field errors from client checks and from API validation, plus a general error alert when needed.
- Submit buttons show a spinner and disable while saving.
- The task form shows a “Create a project first” notice when no project exists.

### Responsive behaviour

- Sidebar becomes an off-canvas drawer below 1024 px, opened from the top-bar menu button and closed by the overlay, the close button, or a navigation link. Modals close with the Escape key, a backdrop click or their close button.
- Dashboard statistics switch from six columns on wide screens to three, then two on small screens.
- Task table switches to stacked cards below 980 px.
- Project cards use a responsive grid and become a single column on small phones.
- Filter controls become a two-column grid on tablets and a single column on small phones.
- Login and register pages hide the marketing panel on smaller screens and keep the form full width.

---

## Automated tests

The backend has an integration test suite in `server/tests/api.test.js`, using Node's built-in test runner, Supertest and an in-memory MongoDB instance from `mongodb-memory-server`.

```bash
cd server
npm test
```

- The first run may download a MongoDB binary for the in-memory server. It needs internet access once and is cached for later runs.
- The tests do **not** connect to your local `taskflow` database and do not use `server/.env`. They set their own test environment and secrets.
- The Express app is tested directly through Supertest; no separate test server or Docker container is needed.

The suite contains **17 integration tests** in five groups:

1. **Health and error handling** (2 tests)
   - Health endpoint and JSON 404 for unknown routes.
   - Malformed JSON returns `400`.
2. **Authentication** (5 tests)
   - Registration returns a JWT, stores a bcrypt hash rather than plain text, hides the password, and rejects duplicate emails with `409`.
   - Registration validation.
   - Login success, wrong password rejection and email normalization.
   - Protected routes reject missing/invalid tokens and accept a valid token.
   - Profile update works and duplicate emails are rejected.
3. **Projects** (4 tests)
   - Full CRUD, date-order validation, status validation, invalid ID and missing project.
   - Search, status filter and deadline sort.
   - One user cannot read, update or delete another user's project.
   - Deleting a project deletes its tasks and leaves other projects' tasks.
4. **Tasks** (4 tests)
   - Full CRUD, populated project data, status-only updates and project task statistics.
   - Validation failures and rejection of another user's project on create and update.
   - One user cannot read, update or delete another user's task.
   - Search, status/priority/project filters, deadline sorting, combined filters, regex-like search text and invalid query parameters.
5. **Dashboard** (2 tests)
   - Counts, completion percentage, overdue definition, recent tasks limit and upcoming deadline ordering.
   - A new user sees zeros, and another user's tasks do not leak into the dashboard.

Run the frontend production build check separately:

```bash
cd client
npm run build
```

---

## Verification

Verified with Node.js 22.14.0 on Windows:

- `cd server && npm test` → **17 tests passed, 0 failed**.
- `cd client && npm run build` → production build completed successfully.
- `npm audit` in both `server/` and `client/` → **0 vulnerabilities**.
- Live checks against the local MongoDB at `127.0.0.1:27017` (`taskflow` database):
  - register, logout, protected-route redirect, failed login, and successful login;
  - project create, details, edit-form load and delete with task cascade;
  - task create, edit, status update, search, status/priority/project filters, deadline sort and overdue highlighting;
  - dashboard counts, completion percentage, recent tasks and upcoming deadlines matching the stored data;
  - profile load and save.

The automated tests use the in-memory MongoDB described above. The live checks used the local MongoDB server, not Atlas. Atlas connectivity depends on your own cluster, user and network settings.

---

## Troubleshooting

### `EADDRINUSE` on port 5000

Another program is using port 5000. Set `PORT=5100` in `server/.env`, set `VITE_API_PROXY=http://127.0.0.1:5100` in `client/.env.local`, and restart both servers.

### `Missing required environment variable(s): MONGO_URI, JWT_SECRET`

`server/.env` is missing or empty. Copy `server/.env.example` to `server/.env` and fill in the values. Start the backend from the `server` directory (or use `npm --prefix server run dev`) so `dotenv` finds the file.

### `MongoDB connected` does not appear

- Check that MongoDB is running locally (`mongodb://127.0.0.1:27017/taskflow`) or that Atlas is reachable.
- For Atlas, confirm the database user password, URL encoding, database user permissions and Network Access IP list.
- Confirm the cluster hostname in `MONGO_URI` is correct.

### Frontend shows “Cannot reach the server”

- Check that the backend is running and that `curl http://localhost:5000/api/health` works.
- If the API uses a different port, set `VITE_API_PROXY` in `client/.env.local` and restart Vite.
- If you changed `client/.env.local`, restart the Vite dev server; environment values are read at startup.

### `403 Origin not allowed by CORS`

Add the frontend origin (scheme, host and port) to the comma-separated `CLIENT_URL` value in `server/.env`, then restart the API. When using the Vite proxy, browser requests are same-origin and CORS is not involved.

### Login says the session expired

The JWT has expired or `JWT_SECRET` changed. Log in again. If you change `JWT_SECRET`, all existing sessions become invalid.

### Task creation says the project was not found

The task form only lists projects owned by the current user. If a project was deleted in another tab, refresh the Tasks page so the project list is current.

### `npm test` fails while downloading MongoDB

`mongodb-memory-server` needs network access on its first run to download a test binary. Try again with internet access, or run the live checks against your local MongoDB using the curl examples above.

### Windows: `cp` is not recognized

Use `Copy-Item .env.example .env` in PowerShell or `copy .env.example .env` in Command Prompt. The application itself does not depend on shell commands.

---

## Known limitations and next steps

These items are outside the scope of the assessment build:

- **No pagination:** project and task list endpoints return all records that match the current user and filters. This is fine for normal assessment data volumes; large workspaces should add pagination. The dashboard lists are capped at five items.
- **Single access token:** there is no refresh token or server-side token revocation. Logout removes the token from the browser.
- **JWT storage:** the token is kept in `localStorage` for simple SPA authentication. A production deployment with strict XSS requirements should consider an HttpOnly, Secure, SameSite cookie and CSRF protection.
- **No password reset or password change:** users can update their name and email on the profile page, but password recovery and change flows are not included.
- **No email verification:** any valid email address can be used to register.
- **Day-level dates in UTC:** tasks and projects use dates, not times or time zones.
- **No task comments, attachments or activity log.**

Possible next steps: pagination, refresh tokens, password reset, project archiving, task labels and per-project dashboards.

---

Built as a complete MERN technical assessment project. The source can be opened directly in VS Code; install dependencies in `server/` and `client/` and follow the [Quick start](#quick-start). -->
