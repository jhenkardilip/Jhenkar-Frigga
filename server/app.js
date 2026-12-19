import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import ApiError from './utils/ApiError.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    // origin(origin, callback) {
    //   // Requests without an Origin header (curl, Postman, server-to-server) are allowed.
    //   if (!origin || allowedOrigins.includes(origin)) {
    //     return callback(null, true);
    //   }
    //   return callback(new ApiError(403, 'Origin not allowed by CORS'));
    // },
    origin(origin, callback) {
    console.log("Frontend origin:", origin);
    console.log("Allowed origins:", allowedOrigins);

    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new ApiError(403, 'Origin not allowed by CORS'));
  },
  })
);

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'TaskFlow API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
