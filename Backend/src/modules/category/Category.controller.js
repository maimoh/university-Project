
import {
  asyncHandler,
  succsesfulResopnse,
} from "../../utils/respons.js";

import * as categoryService from "./category.service.js";


const getUploadedImageUrl = (req) => {
  if (!req.file) return undefined;

  const baseUrl = (
    process.env.PUBLIC_BASE_URL ||
    `${req.protocol}://${req.get("host")}`
  ).replace(/\/+$/, "");

  return `${baseUrl}/uploads/categories/${encodeURIComponent(
    req.file.filename
  )}`;
};



export const createCategory = asyncHandler(
  async (req, res) => {
    const body = req.body ?? {};
    const { name, description } = body;

    const image =
      getUploadedImageUrl(req) ?? body.image;

    const category = await categoryService.createCategory({
      name,
      description,
      image,
    });

    return succsesfulResopnse(
      "Category created successfully",
      { category },
      res,
      201
    );
  }
);



export const getAllCategories = asyncHandler(
  async (_req, res) => {
    const categories =
      await categoryService.getAllCategories();

    return succsesfulResopnse(
      "Done",
      { categories },
      res,
      200
    );
  }
);



export const getCategoryById = asyncHandler(
  async (req, res) => {
    const { categoryId } = req.params;

    const category =
      await categoryService.getCategoryById({
        categoryId,
      });

    return succsesfulResopnse(
      "Done",
      { category },
      res,
      200
    );
  }
);



export const updateCategory = asyncHandler(
  async (req, res) => {
    const { categoryId } = req.params;

    const { name, description } = req.body;

    // If no new file is uploaded, keep the old image.
    const image =
      getUploadedImageUrl(req) ?? req.body.image;

    const category =
      await categoryService.updateCategory({
        categoryId,
        name,
        description,
        image,
      });

    return succsesfulResopnse(
      "Category updated successfully",
      { category },
      res,
      200
    );
  }
);



export const deleteCategory = asyncHandler(
  async (req, res) => {
    const { categoryId } = req.params;

    const category =
      await categoryService.deleteCategory({
        categoryId,
      });

    return succsesfulResopnse(
      "Category deactivated successfully",
      { category },
      res,
      200
    );
  }
);
