import mongoose from 'mongoose';

export const PROJECT_STATUSES = ['Planning', 'Active', 'Completed'];

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters'],
      maxlength: [100, 'Project name cannot be more than 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot be more than 1000 characters'],
      default: '',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
      validate: {
        validator(value) {
          if (!this.startDate || !value) {
            return true;
          }
          return value.getTime() >= this.startDate.getTime();
        },
        message: 'Deadline must be on or after the start date',
      },
    },
    status: {
      type: String,
      enum: {
        values: PROJECT_STATUSES,
        message: `Status must be one of: ${PROJECT_STATUSES.join(', ')}`,
      },
      default: 'Planning',
    },
  },
  { timestamps: true }
);

projectSchema.index({ user: 1, createdAt: -1 });

const Project = mongoose.model('Project', projectSchema);

export default Project;
