
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { api } from "../../services/api";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const initialForm = {
  title: "",
  categoryId: "",
  price: "",
  description: "",
  condition: "good",
};

// ============================================
// Selected Image Preview
// ============================================

function SelectedImagePreview({ item, onRemove }) {
  const [preview, setPreview] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(item.file);

    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [item.file]);

  return (
    <div className="col-6 col-md-3">
      <div className="border rounded p-2 h-100">
        {preview && (
          <img
            src={preview}
            alt={item.file.name}
            className="w-100 rounded"
            style={{
              height: "120px",
              objectFit: "cover",
            }}
          />
        )}

        <small className="d-block text-truncate mt-2">
          {item.file.name}
        </small>

        <small className="text-muted">
          {(item.file.size / 1024 / 1024).toFixed(2)} MB
        </small>

        <button
          type="button"
          className="btn btn-sm btn-outline-danger mt-2 w-100"
          onClick={onRemove}
        >
          Remove
        </button>
      </div>
    </div>
  );
}

// ============================================
// Create / Update Listing Page
// ============================================

export default function CreateItemPage() {
  const { listingId } = useParams();

  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);

  const [categories, setCategories] = useState([]);

  // Images already saved in the database.
  const [existingImages, setExistingImages] = useState([]);

  // New images selected from the user's device.
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [loading, setLoading] = useState(Boolean(listingId));

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  // ==========================================
  // Load Categories and Existing Listing
  // ==========================================

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [categoryResult, listingResult] =
          await Promise.all([
            api.categories.getAll(),

            listingId
              ? api.listings.getById(listingId)
              : Promise.resolve(null),
          ]);

        if (!active) return;

        const loadedCategories =
          categoryResult.categories || [];

        setCategories(loadedCategories);

        if (listingId && !listingResult?.listing) {
          throw new Error(
            "The listing could not be loaded for editing."
          );
        }

        if (listingResult?.listing) {
          const listing = listingResult.listing;

          const categoryId =
            typeof listing.categoryId === "object"
              ? listing.categoryId?._id
              : listing.categoryId;

          setForm({
            title: listing.title || "",

            categoryId: categoryId
              ? String(categoryId)
              : "",

            price: String(listing.price ?? ""),

            description: listing.description || "",

            condition: listing.condition || "good",
          });

          setExistingImages(
            Array.isArray(listing.images)
              ? listing.images
              : []
          );
        } else if (loadedCategories.length) {
          setForm((current) => ({
            ...current,
            categoryId: loadedCategories[0]._id,
          }));
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [listingId]);

  // ==========================================
  // Handle Form Fields
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // ==========================================
  // Select Images
  // ==========================================

  const handleImageSelection = (event) => {
    const files = Array.from(
      event.target.files || []
    );

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!files.length) return;

    setError("");

    const currentImageCount =
      existingImages.length + selectedFiles.length;

    if (currentImageCount + files.length > MAX_IMAGES) {
      setError(
        `You can upload a maximum of ${MAX_IMAGES} images.`
      );
      return;
    }

    const invalidFile = files.find(
      (file) => !ALLOWED_TYPES.includes(file.type)
    );

    if (invalidFile) {
      setError(
        "Only JPG, PNG and WEBP images are allowed."
      );
      return;
    }

    const oversizedFile = files.find(
      (file) => file.size > MAX_IMAGE_SIZE
    );

    if (oversizedFile) {
      setError(
        "Each image must be 5 MB or smaller."
      );
      return;
    }

    const newFiles = files.map((file, index) => ({
      id: `${Date.now()}-${index}-${Math.random()}`,
      file,
    }));

    setSelectedFiles((current) => [
      ...current,
      ...newFiles,
    ]);
  };

  // ==========================================
  // Remove Existing Image
  // ==========================================

  const removeExistingImage = (index) => {
    setExistingImages((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  // ==========================================
  // Remove Newly Selected Image
  // ==========================================

  const removeSelectedImage = (id) => {
    setSelectedFiles((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  // ==========================================
  // Submit Listing
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    const title = form.title.trim();

    const description = form.description.trim();

    const price = Number(form.price);

    // Validate title.
    if (title.length < 5 || title.length > 100) {
      setError(
        "The title must be between 5 and 100 characters."
      );
      return;
    }

    // Validate description.
    if (
      description.length < 20 ||
      description.length > 1000
    ) {
      setError(
        "The description must be between 20 and 1000 characters."
      );
      return;
    }

    // Validate category.
    if (!form.categoryId) {
      setError(
        "Choose an active category before publishing."
      );
      return;
    }

    // Validate price.
    if (!Number.isFinite(price) || price <= 0) {
      setError(
        "Price must be greater than zero."
      );
      return;
    }

    // Validate images count.
    const totalImages =
      existingImages.length + selectedFiles.length;

    if (totalImages < 1 || totalImages > MAX_IMAGES) {
      setError(
        "Please select between 1 and 5 images."
      );
      return;
    }

    setSubmitting(true);

    try {
      // Keep previously uploaded image URLs.
      let images = [...existingImages];

      // Upload new images first.
      if (selectedFiles.length > 0) {
        const uploadResult =
          await api.listings.uploadImages(
            selectedFiles.map((item) => item.file)
          );

        const uploadedImages =
          uploadResult.images;

        if (
          !Array.isArray(uploadedImages) ||
          uploadedImages.length !== selectedFiles.length
        ) {
          throw new Error(
            "The server did not return all uploaded image URLs."
          );
        }

        images = [
          ...images,
          ...uploadedImages,
        ];
      }

      // Prepare Listing payload.
      const payload = {
        title,
        description,
        categoryId: form.categoryId,
        price,
        condition: form.condition,
        images,
      };

      // Create or update listing.
      if (listingId) {
        await api.listings.update(
          listingId,
          payload
        );
      } else {
        await api.listings.create(payload);
      }

      // Navigate after success.
      navigate(
        listingId
          ? "/profile?tab=listings"
          : "/profile",
        {
          replace: true,
          state: {
            listingSaved: true,
          },
        }
      );
    } catch (err) {
      console.error(
        "[UniTrade] Listing submission failed:",
        err
      );

      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // Loading State
  // ==========================================

  if (loading) {
    return (
      <div className="page-state">
        Loading listing form...
      </div>
    );
  }

  // ==========================================
  // Render Page
  // ==========================================

  return (
    <main className="ut-content-page">

      <div className="ut-content-heading">
        <p className="eyebrow">
          SELL TO YOUR UNIVERSITY COMMUNITY
        </p>

        <h1>
          {listingId
            ? "Edit Listing"
            : "Create New Listing"}
        </h1>

        <p>
          Complete the information below to publish your item.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div
          className="alert alert-danger"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* No Categories */}
      {!categories.length && (
        <div className="alert alert-warning">
          No active categories are available.
          Ask a moderator to add categories before creating a listing.
        </div>
      )}

      <section className="ut-form-card">

        <form onSubmit={handleSubmit}>

          {/* Listing Title */}
          <label
            className="form-label"
            htmlFor="title"
          >
            Listing title
          </label>

          <input
            className="form-control mb-3"
            id="title"
            name="title"
            minLength={5}
            maxLength={100}
            required
            value={form.title}
            onChange={handleChange}
          />

          {/* Category */}
          <label
            className="form-label"
            htmlFor="categoryId"
          >
            Category
          </label>

          <select
            className="form-select mb-3"
            id="categoryId"
            name="categoryId"
            required
            value={form.categoryId}
            onChange={handleChange}
          >
            <option value="">
              Choose a category
            </option>

            {categories.map((category) => (
              <option
                key={category._id}
                value={category._id}
              >
                {category.name}
              </option>
            ))}
          </select>

          {/* Price */}
          <label
            className="form-label"
            htmlFor="price"
          >
            Price (EGP)
          </label>

          <input
            className="form-control mb-3"
            id="price"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={form.price}
            onChange={handleChange}
          />

          {/* Condition */}
          <label
            className="form-label"
            htmlFor="condition"
          >
            Condition
          </label>

          <select
            className="form-select mb-3"
            id="condition"
            name="condition"
            value={form.condition}
            onChange={handleChange}
            required
          >
            <option value="new">
              New
            </option>

            <option value="like_new">
              Like new
            </option>

            <option value="good">
              Good
            </option>

            <option value="fair">
              Fair
            </option>
          </select>

          {/* Description */}
          <label
            className="form-label"
            htmlFor="description"
          >
            Description
          </label>

          <textarea
            className="form-control mb-3"
            id="description"
            name="description"
            rows="5"
            minLength={20}
            maxLength={1000}
            required
            value={form.description}
            onChange={handleChange}
          />

          <hr />

          {/* Image Upload */}
          <label
            className="form-label"
            htmlFor="images"
          >
            Product Images
          </label>

          <input
            className="form-control"
            id="images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageSelection}
          />

          <p className="form-text">
            Select up to 5 images.
            Allowed formats: JPG, PNG and WEBP.
            Maximum 5 MB per image.
          </p>

          {/* Image Previews */}
          <div className="row g-3 mt-2">

            {/* Existing Images */}
            {existingImages.map((image, index) => (
              <div
                className="col-6 col-md-3"
                key={`${image}-${index}`}
              >
                <div className="border rounded p-2 h-100">

                  <img
                    src={image}
                    alt={`Existing image ${index + 1}`}
                    className="w-100 rounded"
                    style={{
                      height: "120px",
                      objectFit: "cover",
                    }}
                  />

                  <small className="d-block mt-2">
                    Existing image
                  </small>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger mt-2 w-100"
                    onClick={() =>
                      removeExistingImage(index)
                    }
                  >
                    Remove
                  </button>

                </div>
              </div>
            ))}

            {/* Newly Selected Images */}
            {selectedFiles.map((item) => (
              <SelectedImagePreview
                key={item.id}
                item={item}
                onRemove={() =>
                  removeSelectedImage(item.id)
                }
              />
            ))}

          </div>

          {/* Images Counter */}
          <p className="form-text mt-3">
            Selected images:{" "}
            {existingImages.length + selectedFiles.length}/
            {MAX_IMAGES}
          </p>

          {/* Actions */}
          <div className="d-flex gap-2 mt-4">

            <button
              className="btn btn-primary"
              type="submit"
              disabled={
                submitting ||
                !categories.length
              }
            >
              {submitting
                ? "Uploading images and saving..."
                : listingId
                  ? "Save changes"
                  : "Publish listing"}
            </button>

            <Link
              className="btn btn-outline-secondary"
              to="/profile"
            >
              Cancel
            </Link>

          </div>

        </form>

      </section>

    </main>
  );
}
