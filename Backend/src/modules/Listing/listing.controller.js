import { asyncHandler, succsesfulResopnse } from "../../utils/respons.js";
import * as listingService from "./listing.service.js";


// 1. Create Listing
export const createListing = asyncHandler(async (req, res, next) => {

  const {
    title,
    description,
    categoryId,
    price,
    condition,
    images
  } = req.body;

  const listing = await listingService.createListing({
    userId: req.user._id,
    userRole: req.user.role,
    title,
    description,
    categoryId,
    price,
    condition,
    images
  });

  return succsesfulResopnse(
    "Listing created successfully",
    { listing },
    res,
    201
  );
});


// 2. Get All Listings
export const getAllListings = asyncHandler(async (req, res, next) => {

  const {
    categoryId,
    condition,
    search,
    minPrice,
    maxPrice
  } = req.query;

  const listings = await listingService.getAllListings({
    categoryId,
    condition,
    search,
    minPrice,
    maxPrice
  });

  return succsesfulResopnse(
    "Done",
    { listings },
    res,
    200
  );
});


// 3. Get Listing By ID
export const getListingById = asyncHandler(async (req, res, next) => {

  const { listingId } = req.params;

  const listing = await listingService.getListingById({
    listingId
  });

  return succsesfulResopnse(
    "Done",
    { listing },
    res,
    200
  );
});


// 4. Update Listing
export const updateListing = asyncHandler(async (req, res, next) => {

  const { listingId } = req.params;

  const {
    title,
    description,
    categoryId,
    price,
    condition,
    images
  } = req.body;

  const listing = await listingService.updateListing({
    listingId,
    userId: req.user._id,
    title,
    description,
    categoryId,
    price,
    condition,
    images
  });

  return succsesfulResopnse(
    "Listing updated successfully",
    { listing },
    res,
    200
  );
});


// 5. Delete Listing
export const deleteListing = asyncHandler(async (req, res, next) => {

  const { listingId } = req.params;

  const listing = await listingService.deleteListing({
    listingId,
    userId: req.user._id
  });

  return succsesfulResopnse(
    "Listing archived successfully",
    { listing },
    res,
    200
  );
});