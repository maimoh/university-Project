import { asyncHandler, succsesfulResopnse } from "../../utils/respons.js";
import * as reviewService from "./review.service.js";


// 1. Create Review
export const createReview = asyncHandler(async (req, res, next) => {

  const { listingId } = req.params;
  const { rating, comment } = req.body;

  const review = await reviewService.createReview({
    listingId,
    reviewerId: req.user._id,
    rating,
    comment
  });

  return succsesfulResopnse(
    "Review created successfully",
    { review },
    res,
    201
  );
});


// 2. Get Listing Reviews
export const getListingReviews = asyncHandler(async (req, res, next) => {

  const { listingId } = req.params;

  const reviews = await reviewService.getListingReviews({
    listingId
  });

  return succsesfulResopnse(
    "Done",
    { reviews },
    res,
    200
  );
});


// 3. Update Review
export const updateReview = asyncHandler(async (req, res, next) => {

  const { reviewId } = req.params;
  const { rating, comment } = req.body;

  const review = await reviewService.updateReview({
    reviewId,
    reviewerId: req.user._id,
    rating,
    comment
  });

  return succsesfulResopnse(
    "Review updated successfully",
    { review },
    res,
    200
  );
});


// 4. Delete Review
export const deleteReview = asyncHandler(async (req, res, next) => {

  const { reviewId } = req.params;

  const review = await reviewService.deleteReview({
    reviewId,
    reviewerId: req.user._id
  });

  return succsesfulResopnse(
    "Review deleted successfully",
    { review },
    res,
    200
  );
});