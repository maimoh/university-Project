
import { Router } from "express";

import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./Category.controller.js";

import {
  protect,
  authorization,
} from "../../utils/security/token.security.js";

import {
  categoryImageUpload,
} from "../../utils/categoryImageUpload.js";

const router = Router();

// ============================================
// Get All Categories
// ============================================

router.get(
  "/",
  getAllCategories
);

// ============================================
// Get Category By ID
// ============================================

router.get(
  "/:categoryId",
  getCategoryById
);

// ============================================
// Create Category - Moderator Only
// Supports optional image upload
// ============================================

router.post(
  "/",
  protect,
  authorization("moderator"),
  categoryImageUpload,
  createCategory
);

// ============================================
// Update Category - Moderator Only
// Supports replacing category image
// ============================================

router.patch(
  "/:categoryId",
  protect,
  authorization("moderator"),
  categoryImageUpload,
  updateCategory
);

// ============================================
// Deactivate Category - Moderator Only
// ============================================

router.delete(
  "/:categoryId",
  protect,
  authorization("moderator"),
  deleteCategory
);

export default router;
