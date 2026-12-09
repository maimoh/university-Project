import fs from "node:fs";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { CartItemModel } from "../DB/Models/CartItem.model.js";
import { ReviewModel } from "../DB/Models/Review.model.js";

import { CheckDBConnection } from "../DB/connection.db.js";
import { CategoryModel } from "../DB/Models/Category.model.js";
import { UserModel } from "../DB/Models/User.model.js";
import { ListingModel, condition, listingStatus } from "../DB/Models/Listing.model.js";

dotenv.config({
  path: fileURLToPath(new URL("../config/.env.dev", import.meta.url)),
});


const PRODUCTS_PATH = new URL("../data/product.json", import.meta.url);


const CONDITION_MAP = {
  New: condition.new,
  Used: condition.good,
};


const EXTRA_CATEGORY_DESCRIPTIONS = {
  accessories: "Bags, watches, and student accessories",
};


const USE_PLACEHOLDER_IMAGES = true;

const seed = async () => {
  const sellerEmail = process.env.SEED_SELLER_EMAIL?.trim().toLowerCase();
  if (!sellerEmail) {
    throw new Error("SEED_SELLER_EMAIL must be set in src/config/.env.dev");
  }

  await CheckDBConnection();

  
  const seller = await UserModel.findOne({ email: sellerEmail }).select("_id role");
  if (!seller) {
    throw new Error(`No user found with email ${sellerEmail}. Register it first.`);
  }
  if (seller.role !== "student") {
    throw new Error("SEED_SELLER_EMAIL must belong to a student account");
  }

  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, "utf-8"));

  
  const categoryIds = {};
  for (const name of new Set(products.map((p) => p.category.toLowerCase()))) {
    const category = await CategoryModel.findOneAndUpdate(
      { name },
      {
        $setOnInsert: {
          name,
          description: EXTRA_CATEGORY_DESCRIPTIONS[name] ?? `${name} listings`,
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true },
    );
    categoryIds[name] = category._id;
  }

  let created = 0;
  let updated = 0;
  
if (process.argv.includes("--reset")) {
  const titles = products.map((p) => p.title);

  const oldIds = await ListingModel.find({
    $or: [{ isSeeded: true }, { title: { $in: titles } }],
  }).distinct("_id");

  await CartItemModel.deleteMany({ listingId: { $in: oldIds } });
  await ReviewModel.deleteMany({ listingId: { $in: oldIds } });
  const removed = await ListingModel.deleteMany({ _id: { $in: oldIds } });
  console.log(`Removed ${removed.deletedCount} old listings`);
}

  for (const p of products) {
    const result = await ListingModel.updateOne(
      { sellerId: seller._id, title: p.title },
      {
        $set: {
          sellerId: seller._id,
          categoryId: categoryIds[p.category.toLowerCase()],
          title: p.title,
          description: p.description,
          price: p.price,
          condition: CONDITION_MAP[p.condition] ?? condition.good,
          status: listingStatus.active,
          isSeeded: true,
          images: USE_PLACEHOLDER_IMAGES
            ? p.images.map((_, i) => `https://picsum.photos/seed/${p.id}-${i}/600/450`)
            : p.images,
        },
      },
      { upsert: true, runValidators: true },
    );

    if (result.upsertedCount) created += 1;
    else updated += 1;
  }

  console.log(`Seeded listings for ${sellerEmail}: ${created} created, ${updated} updated`);
};

try {
  await seed();
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}