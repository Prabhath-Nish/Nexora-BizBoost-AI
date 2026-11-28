import mongoose from 'mongoose';

const notificationPreferencesSchema = new mongoose.Schema(
  {
    lowStock: { type: Boolean, default: true },
    marketingReminder: { type: Boolean, default: true },
    financialReminder: { type: Boolean, default: true },
    weeklySummary: { type: Boolean, default: true },
  },
  { _id: false }
);

const businessSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // MVP: one business per user
      index: true,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    businessType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    preferredLanguage: {
      type: String,
      enum: ['English', 'Sinhala', 'Tamil'],
      default: 'English',
    },
    currency: {
      type: String,
      enum: ['LKR', 'USD'],
      default: 'LKR',
    },
    dateFormat: {
      type: String,
      enum: ['YYYY-MM-DD', 'DD/MM/YYYY'],
      default: 'YYYY-MM-DD',
    },
    weeklyGoal: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    uniqueSellingPoint: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    notificationPreferences: {
      type: notificationPreferencesSchema,
      default: () => ({}),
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

export const Business = mongoose.model('Business', businessSchema);
