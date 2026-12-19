import Project from '../models/Project.js';
import Task from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getStartOfTodayUTC } from '../utils/dates.js';

const PROJECT_POPULATE = 'name status deadline';

/**
 * @route   GET /api/dashboard
 * @access  Private
 * @description Returns counts, completion rate, recent tasks and upcoming deadlines.
 */
export const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const startOfToday = getStartOfTodayUTC();

  const [
    totalProjects,
    totalTasks,
    completedTasks,
    inProgressTasks,
    pendingTasks,
    overdueTasks,
    recentTasks,
    upcomingDeadlines,
  ] = await Promise.all([
    Project.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId, status: 'Completed' }),
    Task.countDocuments({ user: userId, status: 'In Progress' }),
    Task.countDocuments({ user: userId, status: 'To Do' }),
    Task.countDocuments({
      user: userId,
      status: { $ne: 'Completed' },
      dueDate: { $lt: startOfToday },
    }),
    Task.find({ user: userId })
      .sort({ createdAt: -1, _id: 1 })
      .limit(5)
      .populate('project', PROJECT_POPULATE),
    Task.find({
      user: userId,
      status: { $ne: 'Completed' },
      dueDate: { $gte: startOfToday },
    })
      .sort({ dueDate: 1, _id: 1 })
      .limit(5)
      .populate('project', PROJECT_POPULATE),
  ]);

  const completionPercentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  res.json({
    success: true,
    data: {
      stats: {
        totalProjects,
        totalTasks,
        completedTasks,
        inProgressTasks,
        pendingTasks,
        overdueTasks,
        completionPercentage,
      },
      recentTasks,
      upcomingDeadlines,
    },
  });
});
