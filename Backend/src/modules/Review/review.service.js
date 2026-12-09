import * as dbService from "../../DB/db.service.js";
import { ReviewModel } from "../../DB/Models/Review.model.js";
import { ListingModel } from "../../DB/Models/Listing.model.js";


// 1. Create Review
export const createReview = async ({
  listingId,
  reviewerId,
  rating,
  comment
}) => {

  // Check Listing
  const listing = await dbService.findById({
    model: ListingModel,
    id: listingId
  });

  if (!listing || listing.status === "archived") {
    throw new Error("Listing not found", { cause: 404 });
  }

  // Prevent Seller From Reviewing Own Listing
  if (listing.sellerId.toString() === reviewerId.toString()) {
    throw new Error("You cannot review your own listing", { cause: 403 });
  }

  // Check Existing Review
  const checkReviewExist = await dbService.findOne({
    model: ReviewModel,
    filter: {
      listingId,
      reviewerId
    }
  });

  if (checkReviewExist) {
    throw new Error("You have already reviewed this listing", {
      cause: 409
    });
  }

  try {

    const review = await dbService.create({
      model: ReviewModel,
      data: {
        listingId,
        reviewerId,
        rating,
        comment
      }
    });

    return review;

  } catch (error) {

    // Handle Duplicate Key Error
    if (error.code === 11000) {
      throw new Error("You have already reviewed this listing", {
        cause: 409
      });
    }

    throw error;
  }
};


// 2. Get Listing Reviews
export const getListingReviews = async ({ listingId }) => {

  const listing = await dbService.findById({
    model: ListingModel,
    id: listingId
  });

  if (!listing) {
    throw new Error("Listing not found", { cause: 404 });
  }

  const reviews = await dbService.find({
    model: ReviewModel,
    filter: { listingId },
    sort: { createdAt: -1 },
    populate: {
      path: "user",
      select: "firstName lastName profileImage university"
    }
  });

  return reviews;
};


// 3. Update Review
export const updateReview = async ({
  reviewId,
  reviewerId,
  rating,
  comment
}) => {

  const review = await dbService.findOne({
    model: ReviewModel,
    filter: {
      _id: reviewId,
      reviewerId
    }
  });

  if (!review) {
    throw new Error("Review not found or you are not the owner", {
      cause: 404
    });
  }

  const updateData = {};

  if (rating !== undefined) {
    updateData.rating = rating;
  }

  if (comment !== undefined) {
    updateData.comment = comment;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("No data provided for update", { cause: 400 });
  }

  const updatedReview = await dbService.findByIdAndUpdate({
    model: ReviewModel,
    id: reviewId,
    data: updateData
  });

  return updatedReview;
};


// 4. Delete Review
export const deleteReview = async ({
  reviewId,
  reviewerId
}) => {

  const review = await dbService.findOne({
    model: ReviewModel,
    filter: {
      _id: reviewId,
      reviewerId
    }
  });

  if (!review) {
    throw new Error("Review not found or you are not the owner", {
      cause: 404
    });
  }

  const deletedReview = await dbService.findByIdAndDelete({
    model: ReviewModel,
    id: reviewId
  });

  return deletedReview;
};