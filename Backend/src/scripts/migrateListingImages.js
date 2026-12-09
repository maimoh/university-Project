import { access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";

import { CheckDBConnection } from "../DB/connection.db.js";
import { ListingModel } from "../DB/Models/Listing.model.js";
import { getCloudinaryClient } from "../utils/cloudinary.js";

dotenv.config({
  path: fileURLToPath(new URL("../config/.env.dev", import.meta.url)),
});

const applyChanges = process.argv.includes("--apply");
const skipMissingFiles = process.argv.includes("--skip-missing");
const unexpectedArguments = process.argv
  .slice(2)
  .filter(
    (argument) =>
      argument !== "--apply" && argument !== "--skip-missing",
  );

const localUploadsDirectory = fileURLToPath(
  new URL("../../uploads/listings/", import.meta.url),
);

const getLocalListingFilename = (image) => {
  try {
    const pathname = decodeURIComponent(new URL(image).pathname);
    const match = pathname.match(
      /^\/uploads\/listings\/([a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}\.(?:jpe?g|png|webp))$/i,
    );

    return match?.[1];
  } catch {
    return undefined;
  }
};

const migrate = async () => {
  if (unexpectedArguments.length) {
    throw new Error(
      `Unsupported argument(s): ${unexpectedArguments.join(", ")}`,
    );
  }

  await CheckDBConnection();
  const listings = await ListingModel.find({ images: { $exists: true } })
    .select("_id images")
    .lean();

  const pending = listings
    .map((listing) => ({
      listing,
      localImages: (Array.isArray(listing.images) ? listing.images : [])
        .map((url, index) => ({
          index,
          url,
          filename: getLocalListingFilename(url),
        }))
        .filter((image) => image.filename),
    }))
    .filter((entry) => entry.localImages.length);

  const imageCount = pending.reduce(
    (count, entry) => count + entry.localImages.length,
    0,
  );

  const availablePending = [];
  const missingImages = [];

  for (const { listing, localImages } of pending) {
    const availableImages = [];

    for (const image of localImages) {
      try {
        await access(path.join(localUploadsDirectory, image.filename));
        availableImages.push(image);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        missingImages.push({ listing, image });
      }
    }

    if (availableImages.length) {
      availablePending.push({ listing, localImages: availableImages });
    }
  }

  const availableImageCount = availablePending.reduce(
    (count, entry) => count + entry.localImages.length,
    0,
  );

  console.log(
    `${applyChanges ? "Apply mode" : "Dry run"}: found ${imageCount} local listing image(s); ${availableImageCount} available and ${missingImages.length} missing.`,
  );

  for (const { listing, image } of missingImages) {
    console.warn(
      `Missing ${image.filename} for listing ${listing._id}; its URL will remain unchanged.`,
    );
  }

  if (missingImages.length && !skipMissingFiles) {
    throw new Error(
      "Missing local images. Restore them or rerun with --skip-missing to migrate only available files.",
    );
  }

  if (!applyChanges) {
    for (const { listing, localImages } of availablePending) {
      for (const image of localImages) {
        console.log(`Would migrate ${image.filename} for listing ${listing._id}`);
      }
    }

    console.log("No listing image URLs or Cloudinary assets were changed.");
    return;
  }

  if (!availableImageCount) {
    console.log("No available listing images to migrate.");
    return;
  }

  const cloudinary = getCloudinaryClient();
  const uploadedByFilename = new Map();
  let migratedCount = 0;

  for (const { listing, localImages } of availablePending) {
    const nextImages = [...listing.images];

    for (const image of localImages) {
      let uploaded = uploadedByFilename.get(image.filename);
      if (!uploaded) {
        const publicId = `unitrade/listings/${path.parse(image.filename).name}`;
        uploaded = await cloudinary.uploader.upload(
          path.join(localUploadsDirectory, image.filename),
          {
            public_id: publicId,
            resource_type: "image",
            overwrite: true,
            invalidate: true,
          },
        );

        if (!uploaded.secure_url) {
          throw new Error(
            `Cloudinary returned no secure URL for ${image.filename}`,
          );
        }

        uploadedByFilename.set(image.filename, uploaded);
      }

      nextImages[image.index] = uploaded.secure_url;
    }

    const result = await ListingModel.updateOne(
      { _id: listing._id, images: listing.images },
      { $set: { images: nextImages } },
    );

    if (result.matchedCount !== 1) {
      throw new Error(
        `Listing ${listing._id} changed during migration; its image URLs were not updated`,
      );
    }

    migratedCount += localImages.length;
    console.log(`Migrated ${localImages.length} image(s) for listing ${listing._id}`);
  }

  console.log(`Migrated ${migratedCount} listing image(s).`);
  if (missingImages.length) {
    console.warn(
      `Skipped ${missingImages.length} missing local image(s); their URLs remain unchanged.`,
    );
  }
};

try {
  await migrate();
} catch (error) {
  console.error(`Listing image migration failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
