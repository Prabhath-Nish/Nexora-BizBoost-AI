import mongoose from 'mongoose';

const customerReviewSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: 'rating must be an integer between 1 and 5',
      },
    },
    reviewDate: {
      type: Date,
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ['Pending', 'Replied'],
      default: 'Pending',
    },
    suggestedReply: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    repliedAt: {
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

customerReviewSchema.index({ businessId: 1, status: 1, reviewDate: -1 });

export const CustomerReview = mongoose.model('CustomerReview', customerReviewSchema);
