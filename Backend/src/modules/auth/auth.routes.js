import { Router } from "express";
import * as authController from "./auth.controller.js";

const router = Router();

// Signup
router.post("/signup", authController.signup);

// Login
router.post("/login", authController.login);

// Refresh access token
router.post("/refresh", authController.refreshToken);

export default router;