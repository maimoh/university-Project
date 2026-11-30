import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({

  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Listing",
    required: [true, "Listing is required"]
  },

  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Reviewer is required"]
  },

  rating: {
    type: Number,
    required: [true, "Rating is required"],
    min: [1, "Minimum rating is 1"],
    max: [5, "Maximum rating is 5"],
    validate: {
      validator: Number.isInteger,
      message: "Rating must be an integer"
    }
  },

  comment: {
    type: String,
    minlength: [3, "Min length is 3 characters"],
    maxlength: [500, "Max length is 500 characters"],
    trim: true
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
reviewSchema.index(
  { listingId: 1, reviewerId: 1 },
  { unique: true }
);

reviewSchema.index({ listingId: 1, createdAt: -1 });

// Virtuals
reviewSchema.virtual("user", {
  ref: "User",
  localField: "reviewerId",
  foreignField: "_id",
  justOne: true
});

export const ReviewModel =
  mongoose.models.Review ||
  mongoose.model("Review", reviewSchema);

ReviewModel.syncIndexes();