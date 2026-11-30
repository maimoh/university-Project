import { Router } from "express";
import * as authController from "./auth.controller.js";

const router = Router();

// Signup
router.post("/signup", authController.signup);

// Login
router.post("/login", authController.login);

export default router;