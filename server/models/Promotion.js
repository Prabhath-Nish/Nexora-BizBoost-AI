import mongoose from 'mongoose';

const promotionSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    originalPriceMinor: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'originalPriceMinor must be an integer',
      },
    },
    discountPercent: {
      type: Number,
      required: true,
      min: 1,
      max: 95,
    },
    promoPriceMinor: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'promoPriceMinor must be an integer',
      },
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Scheduled', 'Completed'],
      default: 'Scheduled',
    },
    source: {
      type: String,
      enum: ['AI Suggestion', 'Owner Approved'],
      default: 'Owner Approved',
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    targetCustomers: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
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

promotionSchema.index({ businessId: 1, status: 1, startDate: -1 });

export const Promotion = mongoose.model('Promotion', promotionSchema);
