import mongoose from 'mongoose';

const aiRecommendationSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['Inventory', 'Marketing', 'Finance', 'Growth'],
      required: true,
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    explanation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 800,
    },
    supportingData: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    suggestedAction: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    targetPage: {
      type: String,
      trim: true,
      default: 'dashboard',
    },
    status: {
      type: String,
      enum: ['Active', 'Acknowledged', 'Dismissed'],
      default: 'Active',
    },
    isDemoExample: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

aiRecommendationSchema.index({ businessId: 1, category: 1, priority: 1, createdAt: -1 });

export const AIRecommendation = mongoose.model('AIRecommendation', aiRecommendationSchema);
