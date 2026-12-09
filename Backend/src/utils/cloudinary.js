import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

export const getCloudinaryClient = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET must be configured",
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
};

export const uploadListingImage = async (buffer) => {
  const client = getCloudinaryClient();
  const publicId = `unitrade/listings/${randomUUID()}`;

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        public_id: publicId,
        resource_type: "image",
        overwrite: false,
        unique_filename: false,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result?.secure_url || !result.public_id) {
          reject(new Error("Cloudinary did not return an image URL"));
          return;
        }

        resolve({
          secureUrl: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    stream.end(buffer);
  });
};

export const deleteCloudinaryImage = async (publicId) => {
  const result = await getCloudinaryClient().uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });

  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error(`Cloudinary did not delete image ${publicId}`);
  }
};

export const getManagedListingImagePublicId = (image) => {
  let url;

  try {
    url = new URL(image);
  } catch {
    return undefined;
  }

  if (url.hostname !== "res.cloudinary.com") return undefined;

  let segments;
  try {
    segments = decodeURIComponent(url.pathname)
      .split("/")
      .filter(Boolean);
  } catch {
    return undefined;
  }

  const cloudName = segments[0];
  if (segments[1] !== "image" || segments[2] !== "upload") {
    return undefined;
  }

  let assetPath = segments.slice(3);
  if (/^v\d+$/.test(assetPath[0] || "")) {
    assetPath = assetPath.slice(1);
  }

  if (
    assetPath.length !== 3 ||
    assetPath[0] !== "unitrade" ||
    assetPath[1] !== "listings"
  ) {
    return undefined;
  }

  const filenameMatch = assetPath[2].match(
    /^([a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12})\.(?:jpe?g|png|webp)$/i,
  );

  if (!filenameMatch) return undefined;

  return {
    cloudName,
    publicId: `unitrade/listings/${filenameMatch[1]}`,
  };
};
