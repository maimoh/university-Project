import { asyncHandler, succsesfulResopnse } from "../../utils/respons.js";
import * as categoryService from "./category.service.js";


// Create Category
export const createCategory = asyncHandler(async (req, res, next) => {

  const { name, description, image } = req.body;

  const category = await categoryService.createCategory({
    name,
    description,
    image
  });

  return succsesfulResopnse(
    "Category created successfully",
    { category },
    res,
    201
  );
});


// Get All Categories
export const getAllCategories = asyncHandler(async (req, res, next) => {

  const categories = await categoryService.getAllCategories();

  return succsesfulResopnse(
    "Done",
    { categories },
    res,
    200
  );
});


// Get Category By ID
export const getCategoryById = asyncHandler(async (req, res, next) => {

  const { categoryId } = req.params;

  const category = await categoryService.getCategoryById({
    categoryId
  });

  return succsesfulResopnse(
    "Done",
    { category },
    res,
    200
  );
});


// Update Category
export const updateCategory = asyncHandler(async (req, res, next) => {

  const { categoryId } = req.params;
  const { name, description, image } = req.body;

  const category = await categoryService.updateCategory({
    categoryId,
    name,
    description,
    image
  });

  return succsesfulResopnse(
    "Category updated successfully",
    { category },
    res,
    200
  );
});


// Delete Category
export const deleteCategory = asyncHandler(async (req, res, next) => {

  const { categoryId } = req.params;

  const category = await categoryService.deleteCategory({
    categoryId
  });

  return succsesfulResopnse(
    "Category deactivated successfully",
    { category },
    res,
    200
  );
});