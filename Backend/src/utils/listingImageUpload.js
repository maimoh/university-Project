
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// Backend root directory
const backendRoot = fileURLToPath(
  new URL("../../", import.meta.url)
);

// Export uploads directory for Express static serving
export const uploadsDirectory = path.join(
  backendRoot,
  "uploads"
);

// Listing images directory
const listingImagesDirectory = path.join(
  uploadsDirectory,
  "listings"
);

// Create directories automatically
fs.mkdirSync(listingImagesDirectory, {
  recursive: true,
});

const allowedMimeTypes = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

// Multer Configuration
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },

  fileFilter: (_req, file, callback) => {
    const extensions = allowedMimeTypes[file.mimetype];

    const actualExtension = path
      .extname(file.originalname)
      .toLowerCase();

    if (!extensions || !extensions.includes(actualExtension)) {
      const error = new Error(
        "Only JPG, PNG and WEBP images are allowed."
      );

      error.statusCode = 415;

      return callback(error);
    }

    callback(null, true);
  },
});

// Export Middleware
export const listingImagesUpload = (req, res, next) => {
  upload.array("images", 5)(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      error.statusCode =
        error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    }

    next(error);
  });
};
