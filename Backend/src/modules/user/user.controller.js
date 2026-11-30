import {
  asyncHandler,
  succsesfulResopnse
} from "../../utils/respons.js";

import * as userService from "./user.service.js";


// Get Logged-In User Profile
export const profile = asyncHandler(async (req, res, next) => {

  const user = await userService.profile({
    user: req.user
  });

  return succsesfulResopnse(
    "Done",
    { user },
    res,
    200
  );
});