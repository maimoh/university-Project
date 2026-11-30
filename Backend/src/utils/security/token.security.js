import jwt from "jsonwebtoken";
import { asyncHandler } from "../respons.js";
import * as dbService from "../../DB/db.service.js";
import { UserModel } from "../../DB/Models/User.model.js";


// Create Access Token
export const createToken = async ({
  payload,
  sign = process.env.ACCESS_TOKEN_SECRET,
  options = {
    expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN) || 1800
  }
} = {}) => {

  return jwt.sign(payload, sign, options);
};


// Create Refresh Token
export const refreshToken = async ({
  payload,
  sign = process.env.REFRESH_TOKEN_SECRET,
  options = {
    expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRES_IN) || 13536000
  }
} = {}) => {

  return jwt.sign(payload, sign, options);
};


// Authentication Middleware
export const protect = asyncHandler(async (req, res, next) => {

  // Get Token
  const [scheme, accessToken] =
    req.headers.authorization?.trim().split(/\s+/) || [];

  if (scheme?.toLowerCase() !== "bearer" || !accessToken) {
    return next(new Error(
      "You are not logged in, please login to access this route",
      { cause: 401 }
    ));
  }

  // Verify Token
  const decoded = jwt.verify(
    accessToken,
    process.env.ACCESS_TOKEN_SECRET
  );

  if (!decoded?._id) {
    return next(new Error("Invalid token payload", {
      cause: 401
    }));
  }

  // Check Current User
  const currentUser = await dbService.findOne({
    model: UserModel,
    filter: { _id: decoded._id },
    select: "-password"
  });

  if (!currentUser) {
    return next(new Error(
      "The user belonging to this token no longer exists",
      { cause: 401 }
    ));
  }

  // Attach User To Request
  req.user = currentUser;

  next();
});


// Authorization Middleware
export const authorization = (...allowedRoles) => {

  return (req, res, next) => {

    if (!req.user) {
      return next(new Error("Authentication required", {
        cause: 401
      }));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new Error("Access denied", {
        cause: 403
      }));
    }

    next();
  };
};