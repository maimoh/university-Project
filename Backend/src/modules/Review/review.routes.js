import { Router } from "express";
import * as reviewController from "./review.controller.js";

import {
  protect
} from "../../utils/security/token.security.js";

const router = Router();


// Create Review
router.post(
  "/listing/:listingId",
  protect,
  reviewController.createReview
);


// Get Listing Reviews
router.get(
  "/listing/:listingId",
  protect,
  reviewController.getListingReviews
);


// Update Review
router.patch(
  "/:reviewId",
  protect,
  reviewController.updateReview
);


// Delete Review
router.delete(
  "/:reviewId",
  protect,
  reviewController.deleteReview
);

export default router;