import mongoose from "mongoose";

export const condition = {
  new: "new",
  likeNew: "like_new",
  good: "good",
  fair: "fair"
};

export const listingStatus = {
  active: "active",
  sold: "sold",
  archived: "archived"
};

const listingSchema = new mongoose.Schema({

  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Seller is required"]
  },

  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "Category is required"]
  },

  title: {
    type: String,
    minlength: [5, "Min length is 5 characters"],
    maxlength: [100, "Max length is 100 characters"],
    required: [true, "Listing title is required"],
    trim: true
  },

  description: {
    type: String,
    minlength: [20, "Min length is 20 characters"],
    maxlength: [1000, "Max length is 1000 characters"],
    required: [true, "Listing description is required"],
    trim: true
  },

  price: {
    type: Number,
    min: [0, "Price cannot be negative"],
    required: [true, "Price is required"]
  },

  condition: {
    type: String,
    enum: {
      values: Object.values(condition),
      message: "{VALUE} is not supported"
    },
    required: [true, "Product condition is required"]
  },

  images: {
    type: [{
      type: String,
      trim: true
    }],
    default: [],
    validate: {
      validator: (images) =>
        images.length >= 1 && images.length <= 5,
      message: "Listing must have between 1 and 5 images"
    }
  },

  status: {
    type: String,
    enum: {
      values: Object.values(listingStatus),
      message: "{VALUE} is not supported"
    },
    default: listingStatus.active
  },
  isSeeded: {
  type: Boolean,
  default: false,
}

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
listingSchema.index({ categoryId: 1, status: 1 });
listingSchema.index({ sellerId: 1 });
listingSchema.index({ title: "text", description: "text" });

export const ListingModel =
  mongoose.models.Listing ||
  mongoose.model("Listing", listingSchema);

ListingModel.syncIndexes();