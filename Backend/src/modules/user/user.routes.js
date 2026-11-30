import { Router } from "express";
import * as userController from "./user.controller.js";

import {
  protect
} from "../../utils/security/token.security.js";

const router = Router();

// Get Logged-In User Profile
router.get(
  "/profile",
  protect,
  userController.profile
);

export default router;