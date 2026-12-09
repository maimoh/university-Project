
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const backendRoot = fileURLToPath(
  new URL("../../", import.meta.url)
);

const profileImagesDirectory = path.join(
  backendRoot,
  "uploads",
  "profiles"
);

fs.mkdirSync(profileImagesDirectory, {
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
    callback(null, profileImagesDirectory);
  },

  filename: (_req, file, callback) => {
    const extension = extensionsByMime[file.mimetype];

    callback(null, `${randomUUID()}${extension}`);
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

export const profileImageUpload = (req, res, next) => {
  upload.single("profileImage")(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      error.statusCode =
        error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    }

    next(error);
  });
};
