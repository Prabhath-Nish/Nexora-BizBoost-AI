import mongoose from 'mongoose';

const marketingContentDraftSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    contentType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    platform: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    product: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    audience: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    objective: {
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
    tone: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Friendly',
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 2000,
      required: true,
    },
    hashtags: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    CTA: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    imageDescription: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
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

marketingContentDraftSchema.index({ businessId: 1, createdAt: -1 });

export const MarketingContentDraft = mongoose.model(
  'MarketingContentDraft',
  marketingContentDraftSchema
);
