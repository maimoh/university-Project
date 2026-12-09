
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";

import { CheckDBConnection } from "./DB/connection.db.js";
import { globalErrorHandeling } from "./utils/respons.js";

// Uploads Directory
import { uploadsDirectory } from "./utils/listingImageUpload.js";

// Routes
import authRouter from "./modules/auth/auth.routes.js";
import userRouter from "./modules/user/user.routes.js";
import categoryRouter from "./modules/category/category.routes.js";
import listingRouter from "./modules/Listing/listing.routes.js";
import reviewRouter from "./modules/Review/review.routes.js";
import cartRouter from "./modules/CartItem/cartItem.routes.js";

// Environment Variables
dotenv.config({
  path: path.resolve("src/config/.env.dev"),
});

export const bootstrap = async () => {
  const app = express();
  const port = process.env.PORT || 5000;

  // ==========================================
  // Middlewares
  // ==========================================

  app.use(cors());
  app.use(express.json());

  // ==========================================
  // Serve Uploaded Images
  // Listings, Categories and Profiles
  // ==========================================

  app.use(
    "/uploads",
    express.static(uploadsDirectory, {
      dotfiles: "deny",
      index: false,
      maxAge: "7d",
    })
  );

  // ==========================================
  // Database Connection
  // ==========================================

  await CheckDBConnection();

  // ==========================================
  // Welcome Route
  // ==========================================

  app.get("/api/v1", (_req, res) => {
    res.json({
      message: "Welcome to UniTrade",
    });
  });

  // ==========================================
  // API Routes
  // ==========================================

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/users", userRouter);
  app.use("/api/v1/categories", categoryRouter);
  app.use("/api/v1/listings", listingRouter);
  app.use("/api/v1/reviews", reviewRouter);
  app.use("/api/v1/cart", cartRouter);

  // ==========================================
  // 404 Not Found
  // ==========================================

  app.use((req, res, next) => {
    const error = new Error(
      `Route not found: ${req.originalUrl}`
    );

    error.statusCode = 404;

    next(error);
  });

  // ==========================================
  // Global Error Handling
  // ==========================================

  app.use(globalErrorHandeling);

  // ==========================================
  // Start Server
  // ==========================================

  app.listen(port, () => {
    console.log(
      `UniTrade server listening on port ${port}`
    );
  });
};
