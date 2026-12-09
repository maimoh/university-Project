import { Router } from "express";
import * as cartItemController from "./cartItem.controller.js";

import {
  protect
} from "../../utils/security/token.security.js";

const router = Router();


// Add To Cart
router.post(
  "/:listingId",
  protect,
  cartItemController.addToCart
);


// Get Cart
router.get(
  "/",
  protect,
  cartItemController.getCart
);


// Remove From Cart
router.delete(
  "/:listingId",
  protect,
  cartItemController.removeFromCart
);


// Clear Cart
router.delete(
  "/",
  protect,
  cartItemController.clearCart
);

export default router;