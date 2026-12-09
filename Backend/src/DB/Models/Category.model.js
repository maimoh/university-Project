import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    minlength: [2, "Min length is 2 characters"],
    maxlength: [50, "Max length is 50 characters"],
    required: [true, "Category name is required"],
    unique: true,
    trim: true,
    lowercase: true
  },

  description: {
    type: String,
    maxlength: [200, "Max length is 200 characters"],
    trim: true
  },

  image: {
    type: String,
    trim: true
  },

  isActive: {
    type: Boolean,
    default: true
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
categorySchema.index({ isActive: 1 });

export const CategoryModel =
  mongoose.models.Category ||
  mongoose.model("Category", categorySchema);

CategoryModel.syncIndexes();