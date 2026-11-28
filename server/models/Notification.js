import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['LOW_STOCK', 'OUT_OF_STOCK', 'MARKETING', 'FINANCE', 'SUMMARY'],
      required: true,
    },
    severity: {
      type: String,
      enum: ['Critical', 'Warning', 'Info'],
      default: 'Info',
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    dedupeKey: {
      type: String,
      trim: true,
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    isResolved: {
      type: Boolean,
      default: false,
    },
    resolvedAt: {
      type: Date,
      default: null,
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

notificationSchema.index(
  { businessId: 1, dedupeKey: 1 },
  {
    unique: true,
    partialFilterExpression: { isResolved: false, dedupeKey: { $type: 'string' } },
  }
);

export const Notification = mongoose.model('Notification', notificationSchema);
