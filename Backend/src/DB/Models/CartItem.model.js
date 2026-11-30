import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"]
  },

  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Listing",
    required: [true, "Listing is required"]
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
cartItemSchema.index(
  { userId: 1, listingId: 1 },
  { unique: true }
);

cartItemSchema.index({ userId: 1 });

// Virtuals
cartItemSchema.virtual("listing", {
  ref: "Listing",
  localField: "listingId",
  foreignField: "_id",
  justOne: true
});

export const CartItemModel =
  mongoose.models.CartItem ||
  mongoose.model("CartItem", cartItemSchema);

CartItemModel.syncIndexes();