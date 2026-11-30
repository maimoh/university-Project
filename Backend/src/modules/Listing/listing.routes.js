import { Router } from "express";
import * as listingController from "./listing.controller.js";

import {
  protect
} from "../../utils/security/token.security.js";

const router = Router();


// Create Listing
router.post(
  "/",
  protect,
  listingController.createListing
);


// Get All Listings
router.get(
  "/",
  protect,
  listingController.getAllListings
);


// Get Listing By ID
router.get(
  "/:listingId",
  protect,
  listingController.getListingById
);


// Update Listing
router.patch(
  "/:listingId",
  protect,
  listingController.updateListing
);


// Delete Listing
router.delete(
  "/:listingId",
  protect,
  listingController.deleteListing
);

export default router;