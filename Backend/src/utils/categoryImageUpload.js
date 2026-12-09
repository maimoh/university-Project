
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const categoryImagesDirectory = fileURLToPath(
  new URL("../../uploads/categories/", import.meta.url)
);

fs.mkdirSync(categoryImagesDirectory, {
  recursive: true,
});

const allowedTypes = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

const extensionsByMime = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, categoryImagesDirectory);
  },

  filename: (_req, file, callback) => {
    const extension = extensionsByMime[file.mimetype];

    callback(
      null,
      `${randomUUID()}${extension}`
    );
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (_req, file, callback) => {
    const extensions = allowedTypes[file.mimetype];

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

export const categoryImageUpload = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      error.statusCode =
        error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    }

    next(error);
  });
};
