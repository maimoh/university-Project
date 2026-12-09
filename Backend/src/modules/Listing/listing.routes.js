
import { Router } from "express";

import * as listingController from "./listing.controller.js";

import {
  validateCreateListing,
  validateUpdateListing,
} from "./listing.validation.js";

import {
  protect,
  authorization,
} from "../../utils/security/token.security.js";

import {
  listingImagesUpload,
} from "../../utils/listingImageUpload.js";

const router = Router();
router.post(
  "/images",
  protect,
  authorization("student"),
  listingImagesUpload,
  listingController.uploadListingImages
);


router.post(
  "/",
  protect,
  validateCreateListing,
  listingController.createListing
);


router.get(
  "/",
  protect,
  listingController.getAllListings
);


router.get(
  "/:listingId",
  protect,
  listingController.getListingById
);


router.patch(
  "/:listingId",
  protect,
  validateUpdateListing,
  listingController.updateListing
);


router.delete(
  "/:listingId",
  protect,
  listingController.deleteListing
);

export default router;
