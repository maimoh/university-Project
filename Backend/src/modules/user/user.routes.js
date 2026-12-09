
import { Router } from "express";

import * as userController from "./user.controller.js";

import {
  protect,
} from "../../utils/security/token.security.js";

import {
  profileImageUpload,
} from "../../utils/profileImageUpload.js";

const router = Router();

// Get Logged-In User Profile
router.get(
  "/profile",
  protect,
  userController.profile
);

// Update User Profile and Upload Profile Picture
router.patch(
  "/profile",
  protect,
  profileImageUpload,
  userController.updateProfile
);

export default router;
