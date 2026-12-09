import * as dbService from "../../DB/db.service.js";
import { UserModel } from "../../DB/Models/User.model.js";

import * as hashSecurity from "../../utils/security/hash.security.js";
import * as crypto from "../../utils/security/crypto.security.js";
import * as token from "../../utils/security/token.security.js";
import isUniversityEmail from "../../utils/universityEmailValidator.js";
import isValidPhoneNumber from "../../utils/phoneValidator.js";


// 1. Signup
export const signup = async ({
  firstName,
  lastName,
  university,
  password,
  email,
  phone
}) => {

  if (
    phone !== undefined &&
    phone !== null &&
    (typeof phone !== "string" ||
      (phone.trim() !== "" && !isValidPhoneNumber(phone)))
  ) {
    throw new Error("Please use a valid Egyptian mobile phone number", {
      cause: 400
    });
  }

  const normalizedPhone =
    typeof phone === "string" ? phone.trim() : undefined;

  // Check University Email
  if (!isUniversityEmail(email)) {
    throw new Error("Please use a valid university email", {
      cause: 400
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Check User Exist
  const checkUserExist = await dbService.findOne({
    model: UserModel,
    filter: { email: normalizedEmail },
    select: "_id"
  });

  if (checkUserExist) {
    throw new Error("Email already exists", { cause: 409 });
  }

  // Hash Password
  const hashPassword = await hashSecurity.generateHash({
    plainText: password,
    saltRounds: 12
  });

  // Encrypt Phone
  const encryptPhone = normalizedPhone
    ? crypto.aesEncrypt(normalizedPhone)
    : undefined;

  const user = await dbService.create({
    model: UserModel,
    data: {
      firstName,
      lastName,
      university,
      password: hashPassword,
      email: normalizedEmail,
      phone: encryptPhone
    }
  });

  // Hide Password
  const userData = user.toObject();
  delete userData.password;

  if (userData.phone) {
    userData.phone = normalizedPhone;
  }

  return userData;
};


// 2. Login
export const login = async ({ email, password }) => {

  const normalizedEmail = email.trim().toLowerCase();

  const user = await dbService.findOne({
    model: UserModel,
    filter: { email: normalizedEmail },
    select: "password _id"
  });

  if (!user) {
    throw new Error("Invalid login credentials", { cause: 401 });
  }

  // Compare Password
  const match = await hashSecurity.compareHash({
    plainText: password,
    hashPassword: user.password
  });

  if (!match) {
    throw new Error("Invalid login credentials", { cause: 401 });
  }

  // Create Access Token
  const access_token = await token.createToken({
    payload: {
      _id: user._id
    }
  });

  // Create Refresh Token
  const refresh_token = await token.refreshToken({
    payload: {
      _id: user._id
    }
  });

  return {
    access_token,
    refresh_token
  };
};


// 3. Get Logged-In User Profile
// Get Logged-In User Profile
export const profile = async ({ user }) => {

  const userData = user.toObject();

  // Remove Password
  delete userData.password;

  // Decrypt Phone
  if (userData.phone) {
    userData.phone = crypto.aesDecrypt(userData.phone);
  }

  return userData;
};

export const updateProfile = async ({
  userId,
  firstName,
  lastName,
  email,
  phone,
  university,
  bio,
  profileImage
}) => {
  const updateData = {};
  const normalizeString = (value, fieldName) => {
    if (typeof value !== "string") {
      throw new Error(`${fieldName} must be a string`, { cause: 400 });
    }

    return value.trim();
  };

  if (firstName !== undefined) {
    updateData.firstName = normalizeString(firstName, "First name");
  }
  if (lastName !== undefined) {
    updateData.lastName = normalizeString(lastName, "Last name");
  }
  if (university !== undefined) {
    updateData.university = normalizeString(university, "University");
  }
  if (bio !== undefined) updateData.bio = normalizeString(bio, "About Me");
// Update Profile Image
if (profileImage !== undefined) {
  if (
    typeof profileImage !== "string" ||
    !profileImage.trim()
  ) {
    throw new Error("Invalid profile image", {
      cause: 400,
    });
  }

  updateData.profileImage = profileImage.trim();
}
  if (email !== undefined) {
    const normalizedEmail = normalizeString(email, "Email").toLowerCase();
    if (!isUniversityEmail(normalizedEmail)) {
      throw new Error("Please use a valid university email", { cause: 400 });
    }

    const existingUser = await dbService.findOne({
      model: UserModel,
      filter: { email: normalizedEmail, _id: { $ne: userId } },
      select: "_id"
    });

    if (existingUser) {
      throw new Error("Email already exists", { cause: 409 });
    }

    updateData.email = normalizedEmail;
  }

  if (phone !== undefined) {
    if (phone !== null && typeof phone !== "string") {
      throw new Error("Phone must be a string", { cause: 400 });
    }

    const normalizedPhone = typeof phone === "string" ? phone.trim() : "";
    if (normalizedPhone && !isValidPhoneNumber(normalizedPhone)) {
      throw new Error("Please use a valid Egyptian mobile phone number", {
        cause: 400
      });
    }

    if (normalizedPhone) {
      updateData.phone = crypto.aesEncrypt(normalizedPhone);
    } else {
      updateData.$unset = { phone: 1 };
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("No profile data provided for update", { cause: 400 });
  }

  const updatedUser = await dbService.findByIdAndUpdate({
    model: UserModel,
    id: userId,
    data: updateData
  });

  if (!updatedUser) {
    throw new Error("User not found", { cause: 404 });
  }

  const userData = updatedUser.toObject();
  delete userData.password;

  if (userData.phone) {
    userData.phone = crypto.aesDecrypt(userData.phone);
  }

  return userData;
};