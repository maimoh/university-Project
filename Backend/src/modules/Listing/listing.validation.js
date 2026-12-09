const supportedConditions = ["new", "like_new", "good", "fair"];

const isHttpUrl = (value) => {
  if (typeof value !== "string") return false;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const reject = (message, next) => next(new Error(message, { cause: 400 }));

export const validateCreateListing = (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return reject("Request body must be a JSON object.", next);
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (title.length < 5 || title.length > 100) {
    return reject("Listing title must be between 5 and 100 characters.", next);
  }

  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  if (description.length < 20 || description.length > 1000) {
    return reject(
      "Listing description must be between 20 and 1000 characters.",
      next,
    );
  }

  if (
    typeof body.categoryId !== "string" ||
    !/^[a-f\d]{24}$/i.test(body.categoryId)
  ) {
    return reject("categoryId must be a valid MongoDB ObjectId.", next);
  }

  const price = Number(body.price);
  if (!Number.isFinite(price) || price <= 0) {
    return reject("Listing price must be greater than zero.", next);
  }

  if (!supportedConditions.includes(body.condition)) {
    return reject("Listing condition is not supported.", next);
  }

  if (
    !Array.isArray(body.images) ||
    body.images.length < 1 ||
    body.images.length > 5 ||
    body.images.some(
      (image) => typeof image !== "string" || !isHttpUrl(image.trim()),
    )
  ) {
    return reject(
      "Provide between 1 and 5 valid HTTP or HTTPS image URLs.",
      next,
    );
  }

  req.body = {
    title,
    description,
    categoryId: body.categoryId,
    price,
    condition: body.condition,
    images: body.images.map((image) => image.trim()),
  };

  return next();
};

// Validate only the fields supplied in a partial listing update.
export const validateUpdateListing = (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return reject("Request body must be a JSON object.", next);
  }

  const updates = {};

  if (Object.hasOwn(body, "title")) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (title.length < 5 || title.length > 100) {
      return reject("Listing title must be between 5 and 100 characters.", next);
    }
    updates.title = title;
  }

  if (Object.hasOwn(body, "description")) {
    const description = typeof body.description === "string" ? body.description.trim() : "";
    if (description.length < 20 || description.length > 1000) {
      return reject("Listing description must be between 20 and 1000 characters.", next);
    }
    updates.description = description;
  }

  if (Object.hasOwn(body, "categoryId")) {
    if (typeof body.categoryId !== "string" || !/^[a-f\d]{24}$/i.test(body.categoryId)) {
      return reject("categoryId must be a valid MongoDB ObjectId.", next);
    }
    updates.categoryId = body.categoryId;
  }

  if (Object.hasOwn(body, "price")) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0) {
      return reject("Listing price must be greater than zero.", next);
    }
    updates.price = price;
  }

  if (Object.hasOwn(body, "condition")) {
    if (!supportedConditions.includes(body.condition)) {
      return reject("Listing condition is not supported.", next);
    }
    updates.condition = body.condition;
  }

  if (Object.hasOwn(body, "images")) {
    if (
      !Array.isArray(body.images) ||
      body.images.length < 1 ||
      body.images.length > 5 ||
      body.images.some((image) => typeof image !== "string" || !isHttpUrl(image.trim()))
    ) {
      return reject("Provide between 1 and 5 valid HTTP or HTTPS image URLs.", next);
    }
    updates.images = body.images.map((image) => image.trim());
  }

  if (Object.keys(updates).length === 0) {
    return reject("Provide at least one valid listing field to update.", next);
  }

  req.body = updates;
  return next();
};
