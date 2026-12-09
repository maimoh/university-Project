import * as dbService from "../../DB/db.service.js";
import { CategoryModel } from "../../DB/Models/Category.model.js";


// Create Category
export const createCategory = async ({
  name,
  description,
  image
}) => {

  if (typeof name !== "string" || !name.trim()) {
    throw new Error("Category name is required", { cause: 400 });
  }

  const normalizedName = name.trim().toLowerCase();

  const checkCategoryExist = await dbService.findOne({
    model: CategoryModel,
    filter: { name: normalizedName }
  });

  if (checkCategoryExist) {
    throw new Error("Category already exists", { cause: 409 });
  }

  return await dbService.create({
    model: CategoryModel,
    data: {
      name: normalizedName,
      description,
      image
    }
  });
};


// Get All Categories
export const getAllCategories = async () => {

  return await dbService.find({
    model: CategoryModel,
    filter: { isActive: true },
    sort: { name: 1 }
  });
};


// Get Category By ID
export const getCategoryById = async ({ categoryId }) => {

  const category = await dbService.findOne({
    model: CategoryModel,
    filter: {
      _id: categoryId,
      isActive: true
    }
  });

  if (!category) {
    throw new Error("Category not found", { cause: 404 });
  }

  return category;
};


// Update Category
export const updateCategory = async ({
  categoryId,
  name,
  description,
  image
}) => {

  const category = await getCategoryById({ categoryId });

  const updateData = {};

  if (name !== undefined) {

    const normalizedName = name.trim().toLowerCase();

    const checkCategoryExist = await dbService.findOne({
      model: CategoryModel,
      filter: {
        name: normalizedName,
        _id: { $ne: categoryId }
      }
    });

    if (checkCategoryExist) {
      throw new Error("Category name already exists", { cause: 409 });
    }

    updateData.name = normalizedName;
  }

  if (description !== undefined) {
    updateData.description = description;
  }

  if (image !== undefined) {
    updateData.image = image;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("No data provided for update", { cause: 400 });
  }

  return await dbService.findByIdAndUpdate({
    model: CategoryModel,
    id: category._id,
    data: updateData
  });
};


// Delete Category (Soft Delete)
export const deleteCategory = async ({ categoryId }) => {

  await getCategoryById({ categoryId });

  return await dbService.findByIdAndUpdate({
    model: CategoryModel,
    id: categoryId,
    data: {
      isActive: false
    }
  });
};