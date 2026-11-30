import {
  asyncHandler,
  succsesfulResopnse
} from "../../utils/respons.js";

import * as cartItemService from "./cartItem.service.js";


// 1. Add To Cart
export const addToCart = asyncHandler(async (req, res, next) => {

  const { listingId } = req.params;

  const cartItem = await cartItemService.addToCart({
    userId: req.user._id,
    userRole: req.user.role,
    listingId
  });

  return succsesfulResopnse(
    "Listing added to cart successfully",
    { cartItem },
    res,
    201
  );
});


// 2. Get Cart
export const getCart = asyncHandler(async (req, res, next) => {

  const cartItems = await cartItemService.getCart({
    userId: req.user._id,
    userRole: req.user.role
  });

  return succsesfulResopnse(
    "Done",
    { cartItems },
    res,
    200
  );
});


// 3. Remove From Cart
export const removeFromCart = asyncHandler(async (req, res, next) => {

  const { listingId } = req.params;

  const cartItem = await cartItemService.removeFromCart({
    userId: req.user._id,
    userRole: req.user.role,
    listingId
  });

  return succsesfulResopnse(
    "Listing removed from cart successfully",
    { cartItem },
    res,
    200
  );
});


// 4. Clear Cart
export const clearCart = asyncHandler(async (req, res, next) => {

  const deletedCount = await cartItemService.clearCart({
    userId: req.user._id,
    userRole: req.user.role
  });

  return succsesfulResopnse(
    "Cart cleared successfully",
    { deletedCount },
    res,
    200
  );
});