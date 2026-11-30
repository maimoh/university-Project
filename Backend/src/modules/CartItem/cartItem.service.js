import * as dbService from "../../DB/db.service.js";
import { CartItemModel } from "../../DB/Models/CartItem.model.js";
import { ListingModel } from "../../DB/Models/Listing.model.js";


// 1. Add To Cart
export const addToCart = async ({
  userId,
  userRole,
  listingId
}) => {

  if (userRole !== "student") {
    throw new Error("Only students can use the cart", { cause: 403 });
  }

  // Check Listing
  const listing = await dbService.findById({
    model: ListingModel,
    id: listingId
  });

  if (!listing || listing.status !== "active") {
    throw new Error("Listing not found or unavailable", { cause: 404 });
  }

  // Prevent Adding Own Listing
  if (listing.sellerId.toString() === userId.toString()) {
    throw new Error("You cannot add your own listing to cart", {
      cause: 403
    });
  }

  // Check Existing Cart Item
  const checkCartItemExist = await dbService.findOne({
    model: CartItemModel,
    filter: {
      userId,
      listingId
    }
  });

  if (checkCartItemExist) {
    throw new Error("Listing already exists in your cart", {
      cause: 409
    });
  }

  try {

    const cartItem = await dbService.create({
      model: CartItemModel,
      data: {
        userId,
        listingId
      }
    });

    return cartItem;

  } catch (error) {

    if (error.code === 11000) {
      throw new Error("Listing already exists in your cart", {
        cause: 409
      });
    }

    throw error;
  }
};


// 2. Get Cart
export const getCart = async ({ userId, userRole }) => {

  if (userRole !== "student") {
    throw new Error("Only students can access the cart", { cause: 403 });
  }

  const cartItems = await dbService.find({
    model: CartItemModel,
    filter: { userId },
    sort: { createdAt: -1 },
    populate: {
      path: "listing",
      select: "title description price condition images status categoryId sellerId"
    }
  });

  return cartItems;
};


// 3. Remove From Cart
export const removeFromCart = async ({
  userId,
  userRole,
  listingId
}) => {

  if (userRole !== "student") {
    throw new Error("Only students can modify the cart", { cause: 403 });
  }

  const cartItem = await dbService.findOne({
    model: CartItemModel,
    filter: {
      userId,
      listingId
    }
  });

  if (!cartItem) {
    throw new Error("Cart item not found", { cause: 404 });
  }

  const deletedCartItem = await dbService.findByIdAndDelete({
    model: CartItemModel,
    id: cartItem._id
  });

  return deletedCartItem;
};


// 4. Clear Cart
export const clearCart = async ({ userId, userRole }) => {

  if (userRole !== "student") {
    throw new Error("Only students can clear the cart", { cause: 403 });
  }

  const result = await dbService.deleteMany({
    model: CartItemModel,
    filter: { userId }
  });

  if (result.deletedCount === 0) {
    throw new Error("Your cart is already empty", { cause: 404 });
  }

  return result.deletedCount;
};