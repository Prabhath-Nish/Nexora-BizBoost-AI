import mongoose from 'mongoose';

const marketingTaskSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      default: () => new mongoose.Types.ObjectId(),
    },
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    durationMinutes: {
      type: Number,
      min: 1,
      max: 240,
      default: 10,
    },
    platform: {
      type: String,
      trim: true,
      maxlength: 80,
      required: true,
    },
    content: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    CTA: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    status: {
      type: String,
      enum: ['PENDING', 'COMPLETED'],
      default: 'PENDING',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const marketingPlanSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    weekStarting: {
      type: Date,
      required: true,
    },
    weekTheme: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    language: {
      type: String,
      enum: ['English', 'Sinhala', 'Tamil'],
      default: 'English',
    },
    tasks: {
      type: [marketingTaskSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

marketingPlanSchema.index({ businessId: 1, weekStarting: -1 });

export const MarketingPlan = mongoose.model('MarketingPlan', marketingPlanSchema);
