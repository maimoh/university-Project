import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";

import { CheckDBConnection } from "../DB/connection.db.js";
import { CategoryModel } from "../DB/Models/Category.model.js";
import { UserModel } from "../DB/Models/User.model.js";
import { generateHash } from "../utils/security/hash.security.js";
import isUniversityEmail from "../utils/universityEmailValidator.js";

dotenv.config({
  path: fileURLToPath(new URL("../config/.env.dev", import.meta.url)),
});

const starterCategories = [
  { name: "Books", description: "Textbooks, notes, and study materials" },
  { name: "Electronics", description: "Computers, phones, and accessories" },
  { name: "Furniture", description: "Furniture and room essentials" },
  { name: "Clothing", description: "Clothing, shoes, and accessories" },
  { name: "Other", description: "Other student listings" },
];

const requiredValue = (name) => {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`${name} must be set in src/config/.env.dev`);
  }
  return value;
};

const seed = async () => {
  const email = requiredValue("SEED_MODERATOR_EMAIL").trim().toLowerCase();
  const password = requiredValue("SEED_MODERATOR_PASSWORD");

  if (password.length < 8) {
    throw new Error("SEED_MODERATOR_PASSWORD must be at least 8 characters");
  }
  if (!isUniversityEmail(email)) {
    throw new Error("SEED_MODERATOR_EMAIL must use an allowed university email domain");
  }

  await CheckDBConnection();
  await Promise.all([UserModel.init(), CategoryModel.init()]);

  const existingModerator = await UserModel.findOne({ email }).select("_id role");
  if (existingModerator && existingModerator.role !== "moderator") {
    throw new Error(
      "SEED_MODERATOR_EMAIL already belongs to a non-moderator account; use a separate email",
    );
  }

  if (!existingModerator) {
    const firstName = process.env.SEED_MODERATOR_FIRST_NAME?.trim() || "UniTrade";
    const lastName = process.env.SEED_MODERATOR_LAST_NAME?.trim() || "Moderator";
    const university = process.env.SEED_MODERATOR_UNIVERSITY?.trim() || "UniTrade";

    await UserModel.create({
      firstName,
      lastName,
      university,
      email,
      password: await generateHash({ plainText: password }),
      role: "moderator",
    });

    console.log(`Created moderator account for ${email}`);
  } else {
    console.log(`Moderator account already exists for ${email}`);
  }

  for (const category of starterCategories) {
    await CategoryModel.updateOne(
      { name: category.name.toLowerCase() },
      {
        $setOnInsert: {
          ...category,
          isActive: true,
        },
      },
      { upsert: true, runValidators: true },
    );
  }

  console.log(`Ensured ${starterCategories.length} starter categories exist`);
};

try {
  await seed();
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
