import { asyncHandler, succsesfulResopnse } from "../../utils/respons.js";
import * as listingService from "./listing.service.js";
import {
  deleteCloudinaryImage,
  uploadListingImage,
} from "../../utils/cloudinary.js";

export const uploadListingImages = asyncHandler(
  async (req, res) => {
    if (!req.files || req.files.length === 0) {
      throw new Error("Please select at least one image.", {
        cause: 400,
      });
    }

    const uploadedImages = [];

    try {
      for (const file of req.files) {
        uploadedImages.push(await uploadListingImage(file.buffer));
      }
    } catch (error) {
      const cleanupErrors = [];

      for (const image of uploadedImages) {
        try {
          await deleteCloudinaryImage(image.publicId);
        } catch (cleanupError) {
          cleanupErrors.push(cleanupError);
        }
      }

      if (cleanupErrors.length) {
        throw new AggregateError(
          [error, ...cleanupErrors],
          "Image upload failed and some uploaded Cloudinary images could not be cleaned up",
          { cause: error },
        );
      }

      throw error;
    }

    const images = uploadedImages.map((image) => image.secureUrl);

    return succsesfulResopnse(
      "Images uploaded successfully",
      { images },
      res,
      201
    );
  }
);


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
    maxPrice,
    page,
    limit,
    sort,
    mine
  } = req.query;

  const result = await listingService.getAllListings({
    categoryId,
    condition,
    search,
    minPrice,
    maxPrice,
    page,
    limit,
    sort,

    
    // "mine" uses the authenticated user's ID.
    sellerId: mine === "true"
      ? req.user._id
      : undefined,

    
    excludeSeeded: mine === "true"
  });

  return succsesfulResopnse(
    "Done",
    {
      listings: result.listings,
      pagination: result.pagination
    },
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
    "Listing permanently deleted successfully",
    { listing },
    res,
    200
  );
});