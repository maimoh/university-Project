
import {
  asyncHandler,
  succsesfulResopnse,
} from "../../utils/respons.js";

import * as userService from "./user.service.js";

// ============================================
// Get Logged-In User Profile
// ============================================

export const profile = asyncHandler(async (req, res) => {
  const user = await userService.profile({
    user: req.user,
  });

  return succsesfulResopnse(
    "Done",
    { user },
    res,
    200
  );
});

// ============================================
// Update User Profile
// Supports Profile Picture Upload
// ============================================

export const updateProfile = asyncHandler(async (req, res) => {
  // Prevent clients from submitting arbitrary image URLs.
  const {
    profileImage: _ignoredProfileImage,
    ...profileFields
  } = req.body || {};

  let profileImage;

  if (req.file) {
    const baseUrl = (
      process.env.PUBLIC_BASE_URL ||
      `${req.protocol}://${req.get("host")}`
    ).replace(/\/+$/, "");

    profileImage =
      `${baseUrl}/uploads/profiles/${encodeURIComponent(
        req.file.filename
      )}`;
  }

  const user = await userService.updateProfile({
    userId: req.user._id,
    ...profileFields,
    ...(profileImage ? { profileImage } : {}),
  });

  return succsesfulResopnse(
    "Profile updated successfully",
    { user },
    res,
    200
  );
});
