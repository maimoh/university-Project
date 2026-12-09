import {
  asyncHandler,
  succsesfulResopnse
} from "../../utils/respons.js";

import * as authService from "./auth.service.js";


// 1. Signup
export const signup = asyncHandler(async (req, res, next) => {

  const {
    firstName,
    lastName,
    university,
    password,
    email,
    phone
  } = req.body;

  const user = await authService.signup({
    firstName,
    lastName,
    university,
    password,
    email,
    phone
  });

  return succsesfulResopnse(
    "User created successfully",
    { user },
    res,
    201
  );
});


// 2. Login
export const login = asyncHandler(async (req, res, next) => {

  const { email, password } = req.body ?? {};

  const tokens = await authService.login({
    email,
    password
  });

  return succsesfulResopnse(
    "Login successfully",
    { ...tokens },
    res,
    200
  );
});

export const refreshToken = asyncHandler(async (req, res, next) => {
  const { refresh_token } = req.body;

  const tokens = await authService.refreshAccessToken({ refresh_token });

  return succsesfulResopnse(
    "Access token refreshed successfully",
    tokens,
    res,
    200
  );
});