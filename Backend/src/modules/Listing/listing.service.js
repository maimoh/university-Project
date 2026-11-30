import * as dbService from "../../DB/db.service.js";
import { ListingModel } from "../../DB/Models/Listing.model.js";
import { CategoryModel } from "../../DB/Models/Category.model.js";


// 1. Create Listing
export const createListing = async ({
  userId,
  userRole,
  title,
  description,
  categoryId,
  price,
  condition,
  images
}) => {

  if (userRole !== "student") {
    throw new Error("Only students can create listings", { cause: 403 });
  }

  const checkCategoryExist = await dbService.findOne({
    model: CategoryModel,
    filter: {
      _id: categoryId,
      isActive: true
    }
  });

  if (!checkCategoryExist) {
    throw new Error("Category not found or inactive", { cause: 404 });
  }

  const listing = await dbService.create({
    model: ListingModel,
    data: {
      sellerId: userId,
      title,
      description,
      categoryId,
      price,
      condition,
      images
    }
  });

  return listing;
};


// 2. Get All Listings
export const getAllListings = async ({
  categoryId,
  condition,
  search,
  minPrice,
  maxPrice
} = {}) => {

  const filter = {
    status: "active"
  };

  if (categoryId) {
    filter.categoryId = categoryId;
  }

  if (condition) {
    filter.condition = condition;
  }

  if (search?.trim()) {
    filter.$text = {
      $search: search.trim()
    };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {

    filter.price = {};

    if (minPrice !== undefined && minPrice !== "") {
      filter.price.$gte = Number(minPrice);
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      filter.price.$lte = Number(maxPrice);
    }
  }

  const listings = await dbService.find({
    model: ListingModel,
    filter,
    sort: { createdAt: -1 }
  });

  return listings;
};


// 3. Get Listing By ID
export const getListingById = async ({ listingId }) => {

  const listing = await dbService.findOne({
    model: ListingModel,
    filter: {
      _id: listingId,
      status: { $ne: "archived" }
    }
  });

  if (!listing) {
    throw new Error("Listing not found", { cause: 404 });
  }

  return listing;
};


// 4. Update Listing
export const updateListing = async ({
  listingId,
  userId,
  title,
  description,
  categoryId,
  price,
  condition,
  images
}) => {

  const listing = await dbService.findOne({
    model: ListingModel,
    filter: {
      _id: listingId,
      sellerId: userId,
      status: "active"
    }
  });

  if (!listing) {
    throw new Error("Listing not found or you are not the owner", {
      cause: 404
    });
  }

  const updateData = {};

  if (title !== undefined) {
    updateData.title = title;
  }

  if (description !== undefined) {
    updateData.description = description;
  }

  if (categoryId !== undefined) {

    const checkCategoryExist = await dbService.findOne({
      model: CategoryModel,
      filter: {
        _id: categoryId,
        isActive: true
      }
    });

    if (!checkCategoryExist) {
      throw new Error("Category not found or inactive", { cause: 404 });
    }

    updateData.categoryId = categoryId;
  }

  if (price !== undefined) {
    updateData.price = price;
  }

  if (condition !== undefined) {
    updateData.condition = condition;
  }

  if (images !== undefined) {
    updateData.images = images;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("No data provided for update", { cause: 400 });
  }

  const updatedListing = await dbService.findByIdAndUpdate({
    model: ListingModel,
    id: listingId,
    data: updateData
  });

  return updatedListing;
};


// 5. Delete Listing (Soft Delete)
export const deleteListing = async ({ listingId, userId }) => {

  const listing = await dbService.findOne({
    model: ListingModel,
    filter: {
      _id: listingId,
      sellerId: userId,
      status: "active"
    }
  });

  if (!listing) {
    throw new Error("Listing not found or you are not the owner", {
      cause: 404
    });
  }

  const deletedListing = await dbService.findByIdAndUpdate({
    model: ListingModel,
    id: listingId,
    data: {
      status: "archived"
    }
  });

  return deletedListing;
};