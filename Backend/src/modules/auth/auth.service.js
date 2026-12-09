import * as dbService from "../../DB/db.service.js";
import { UserModel } from "../../DB/Models/User.model.js";

import * as hashSecurity from "../../utils/security/hash.security.js";
import * as crypto from "../../utils/security/crypto.security.js";
import * as token from "../../utils/security/token.security.js";

import isUniversityEmail from "../../utils/universityEmailValidator.js";
import isValidPhoneNumber from "../../utils/phoneValidator.js";


// 1. Signup
const MIN_PASSWORD_LENGTH = 8;
export const signup = async ({
  firstName,
  lastName,
  university,
  password,
  email,
  phone
}) => {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
      { cause: 400 }
    );
  }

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

  // Create User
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

  // Prepare Response
  const userData = user.toObject();

  // Remove Password
  delete userData.password;

  // Return Original Phone In Response
  if (userData.phone) {
    userData.phone = normalizedPhone;
  }

  return userData;
};


// 2. Login
export const login = async ({
  email,
  password
}) => {

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    throw new Error("Email and password are required", {
      cause: 400
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Find User
  const user = await dbService.findOne({
    model: UserModel,
    filter: { email: normalizedEmail },
    select: "password _id"
  });

  if (!user) {
    throw new Error("Invalid login credentials", {
      cause: 401
    });
  }

  // Compare Password
  const match = await hashSecurity.compareHash({
    plainText: password,
    hashPassword: user.password
  });

  if (!match) {
    throw new Error("Invalid login credentials", {
      cause: 401
    });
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

export const refreshAccessToken = async ({ refresh_token }) => {
  const decoded = await token.verifyRefreshToken(refresh_token);
  const user = await dbService.findOne({
    model: UserModel,
    filter: { _id: decoded._id },
    select: "_id"
  });

  if (!user) {
    throw new Error("The user belonging to this token no longer exists", {
      cause: 401
    });
  }

  const access_token = await token.createToken({
    payload: {
      _id: user._id
    }
  });

  return { access_token };
};