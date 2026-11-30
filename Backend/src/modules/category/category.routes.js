import { Router } from "express";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} from "./Category.controller.js";

import {
  protect,
  authorization
} from "../../utils/security/token.security.js";

const router = Router();


// Get All Categories
router.get(
  "/",
  getAllCategories
);


// Get Category By ID
router.get(
  "/:categoryId",
  getCategoryById
);


// Create Category - Moderator Only
router.post(
  "/",
  protect,
  authorization("moderator"),
  createCategory
);


// Update Category - Moderator Only
router.patch(
  "/:categoryId",
  protect,
  authorization("moderator"),
  updateCategory
);


// Delete Category - Moderator Only
router.delete(
  "/:categoryId",
  protect,
  authorization("moderator"),
  deleteCategory
);

export default router;