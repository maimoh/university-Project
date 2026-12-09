
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";

import { api } from "../../services/api";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const emptyCategory = {
  name: "",
  description: "",
  imageFile: null,
};

// ============================================
// Category Image Picker
// ============================================

function CategoryImagePicker({
  id,
  file,
  currentImage,
  onFileChange,
}) {
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  const displayedImage = preview || currentImage;

  return (
    <div className="moderator-image-picker">
      <label
        className="form-label"
        htmlFor={id}
      >
        Category Image (Optional)
      </label>

      {displayedImage ? (
        <div className="mb-2">
          <img
            src={displayedImage}
            alt="Category preview"
            style={{
              width: "110px",
              height: "90px",
              objectFit: "cover",
              borderRadius: "10px",
              border: "1px solid #e5eaf2",
            }}
          />

          <small className="d-block text-muted mt-1">
            {file ? "New image preview" : "Current category image"}
          </small>
        </div>
      ) : (
        <div
          className="mb-2 d-flex align-items-center justify-content-center"
          style={{
            width: "110px",
            height: "90px",
            borderRadius: "10px",
            border: "1px dashed #cbd5e1",
            background: "#f8fafc",
            color: "#758196",
            fontSize: "12px",
          }}
        >
          No image selected
        </div>
      )}

      <input
        id={id}
        type="file"
        className="form-control"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const selectedFile =
            event.target.files?.[0] || null;

          event.target.value = "";

          onFileChange(selectedFile);
        }}
      />

      <small className="form-text text-muted">
        JPG, PNG or WEBP. Maximum 5 MB.
      </small>

      {file && (
        <button
          type="button"
          className="btn btn-sm btn-outline-danger mt-2"
          onClick={() => onFileChange(null)}
        >
          Remove selected image
        </button>
      )}
    </div>
  );
}

// ============================================
// Moderator Dashboard
// ============================================

export default function ModeratorDashboard() {
  const [categories, setCategories] = useState([]);

  const [activeListings, setActiveListings] = useState(0);
  const [listingRows, setListingRows] = useState([]);
  const [listingLoadError, setListingLoadError] = useState("");

  const [form, setForm] = useState(emptyCategory);

  const [editingId, setEditingId] = useState(null);
  const [editingForm, setEditingForm] = useState(emptyCategory);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workingId, setWorkingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // Load Dashboard Data
  // ==========================================

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [categoryResult, listingResult] =
        await Promise.allSettled([
          api.categories.getAll(),
          api.listings.getAll(),
        ]);

      if (categoryResult.status === "fulfilled") {
        setCategories(
          categoryResult.value.categories || []
        );
      } else {
        throw categoryResult.reason;
      }

      if (listingResult.status === "fulfilled") {
        const nextListings =
          listingResult.value.listings || [];

        setListingRows(nextListings);
setActiveListings(
  listingResult.value.pagination?.total ??
  nextListings.length
);        setListingLoadError("");
      } else {
        setListingRows([]);
        setActiveListings(0);

        setListingLoadError(
          listingResult.reason?.message ||
          "Could not load active listings."
        );
      }
    } catch (loadError) {
      setError(
        loadError.message ||
        "Could not load moderator dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // ==========================================
  // Validate Image
  // ==========================================

  const validateImage = (file) => {
    if (!file) return "";

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return "Only JPG, PNG and WEBP images are allowed.";
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return "Image must be 5 MB or smaller.";
    }

    return "";
  };

  // ==========================================
  // Create Category
  // ==========================================

  const handleCreateChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleCreateImageChange = (file) => {
    setError("");

    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setForm((current) => ({
      ...current,
      imageFile: file,
    }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        imageFile: form.imageFile,
      };

      if (
        payload.name.length < 2 ||
        payload.name.length > 50
      ) {
        throw new Error(
          "Category name must be between 2 and 50 characters."
        );
      }

      if (payload.description.length > 200) {
        throw new Error(
          "Category description cannot exceed 200 characters."
        );
      }

      await api.categories.create(payload);

      setForm(emptyCategory);
      setSuccess("Category created successfully.");

      await loadDashboard();
    } catch (saveError) {
      setError(
        saveError.message ||
        "Could not create category."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // Start Editing Category
  // ==========================================

  const startEdit = (category) => {
    setEditingId(category._id);

    setEditingForm({
      name: category.name || "",
      description: category.description || "",
      imageFile: null,
    });

    setError("");
    setSuccess("");
  };

  // ==========================================
  // Update Category
  // ==========================================

  const handleEditChange = (event) => {
    setEditingForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleEditImageChange = (file) => {
    setError("");

    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setEditingForm((current) => ({
      ...current,
      imageFile: file,
    }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingId) return;

    setError("");
    setSuccess("");
    setWorkingId(editingId);

    try {
      const payload = {
        name: editingForm.name.trim(),
        description: editingForm.description.trim(),
        imageFile: editingForm.imageFile,
      };

      if (
        payload.name.length < 2 ||
        payload.name.length > 50
      ) {
        throw new Error(
          "Category name must be between 2 and 50 characters."
        );
      }

      if (payload.description.length > 200) {
        throw new Error(
          "Category description cannot exceed 200 characters."
        );
      }

      await api.categories.update(
        editingId,
        payload
      );

      setEditingId(null);
      setEditingForm(emptyCategory);

      setSuccess("Category updated successfully.");

      await loadDashboard();
    } catch (updateError) {
      setError(
        updateError.message ||
        "Could not update category."
      );
    } finally {
      setWorkingId(null);
    }
  };

  // ==========================================
  // Deactivate Category
  // ==========================================

  const handleDeactivate = async (categoryId) => {
    const confirmed = window.confirm(
      "Deactivate this category? It will no longer be available when students create listings."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setWorkingId(categoryId);

    try {
      await api.categories.remove(categoryId);

      setCategories((current) =>
        current.filter(
          (category) => category._id !== categoryId
        )
      );

      setSuccess("Category deactivated successfully.");

      if (editingId === categoryId) {
        setEditingId(null);
        setEditingForm(emptyCategory);
      }
    } catch (deleteError) {
      setError(
        deleteError.message ||
        "Could not deactivate category."
      );
    } finally {
      setWorkingId(null);
    }
  };

  // ==========================================
  // Render Dashboard
  // ==========================================

  return (
    <main className="moderator-page">

      {/* Dashboard Header */}
      <header className="moderator-heading">
        <div>
          <p className="eyebrow">
            UNITRADE CONTROL CENTER
          </p>

          <h1>Moderator Dashboard</h1>

          <p>
            Manage active marketplace categories and review marketplace totals.
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          type="button"
          onClick={loadDashboard}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh dashboard"}
        </button>
      </header>

      {/* Messages */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      {/* Statistics */}
      <section className="moderator-stats">
        <article className="moderator-stat-card">
          <span>Active categories</span>
          <strong>{categories.length}</strong>
        </article>

        <article className="moderator-stat-card">
          <span>Active listings</span>
          <strong>{activeListings}</strong>
        </article>

        <article className="moderator-stat-card">
          <span>Moderator actions</span>
          <strong>Category management</strong>
        </article>
      </section>

      {/* Active Listings */}
      <section className="moderator-panel">
        <div className="moderator-panel-heading">
          <div>
            <h2>Active marketplace listings</h2>
            <p>
              Read-only overview from the existing listings API.
            </p>
          </div>

          <span className="moderator-listing-count">
            {activeListings} active
          </span>
        </div>

        {listingLoadError && (
          <div className="alert alert-warning">
            {listingLoadError}
          </div>
        )}

        {listingRows.length === 0 ? (
          <p className="text-muted mb-0">
            No active listings are available.
          </p>
        ) : (
          <div className="moderator-listing-table-wrap">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Price</th>
                  <th>Condition</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {listingRows.map((listing) => (
                  <tr key={listing._id}>
                    <td>
                      <strong>{listing.title}</strong>
                    </td>

                    <td>
                      {Number(
                        listing.price || 0
                      ).toLocaleString()} EGP
                    </td>

                    <td>
                      {String(
                        listing.condition || ""
                      ).replaceAll("_", " ")}
                    </td>

                    <td>
                      {listing.createdAt
                        ? new Date(
                            listing.createdAt
                          ).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <Link
                        className="btn btn-sm btn-outline-primary"
                        to={`/product/${listing._id}`}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create Category */}
      <section className="moderator-panel">
        <div className="moderator-panel-heading">
          <div>
            <h2>Create category</h2>
            <p>
              Add a new category and optionally upload its image.
            </p>
          </div>
        </div>

        <form
          className="moderator-category-form"
          onSubmit={handleCreate}
        >
          <label>
            Category name

            <input
              className="form-control"
              name="name"
              minLength={2}
              maxLength={50}
              required
              value={form.name}
              onChange={handleCreateChange}
            />
          </label>

          <label>
            Description

            <textarea
              className="form-control"
              name="description"
              maxLength={200}
              rows="2"
              value={form.description}
              onChange={handleCreateChange}
            />
          </label>

          <CategoryImagePicker
            id="create-category-image"
            file={form.imageFile}
            onFileChange={handleCreateImageChange}
          />

          <button
            className="btn btn-primary"
            type="submit"
            disabled={saving}
          >
            {saving ? "Creating..." : "Create category"}
          </button>
        </form>
      </section>

      {/* Category Management */}
      <section className="moderator-panel">
        <div className="moderator-panel-heading">
          <div>
            <h2>Category management</h2>
            <p>
              {categories.length} active categories
            </p>
          </div>
        </div>

        {loading ? (
          <div className="page-state">
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="up-empty-state">
            <h3>No active categories</h3>
            <p>
              Create the first category to allow students to publish listings.
            </p>
          </div>
        ) : (
          <div className="moderator-category-list">
            {categories.map((category) => (
              <article
                className="moderator-category-card"
                key={category._id}
              >
                {editingId === category._id ? (
                  <form
                    className="moderator-edit-form"
                    onSubmit={handleUpdate}
                  >
                    <label>
                      Name

                      <input
                        className="form-control"
                        name="name"
                        minLength={2}
                        maxLength={50}
                        required
                        value={editingForm.name}
                        onChange={handleEditChange}
                      />
                    </label>

                    <label>
                      Description

                      <textarea
                        className="form-control"
                        name="description"
                        maxLength={200}
                        rows="2"
                        value={editingForm.description}
                        onChange={handleEditChange}
                      />
                    </label>

                    <CategoryImagePicker
                      id={`edit-category-image-${category._id}`}
                      file={editingForm.imageFile}
                      currentImage={category.image}
                      onFileChange={handleEditImageChange}
                    />

                    <div className="moderator-actions">
                      <button
                        className="btn btn-primary btn-sm"
                        type="submit"
                        disabled={workingId === category._id}
                      >
                        {workingId === category._id
                          ? "Saving..."
                          : "Save changes"}
                      </button>

                      <button
                        className="btn btn-outline-secondary btn-sm"
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditingForm(emptyCategory);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="moderator-category-copy">
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          loading="lazy"
                        />
                      ) : (
                        <div className="category-image-placeholder">
                          No image
                        </div>
                      )}

                      <div>
                        <h3>{category.name}</h3>

                        <p>
                          {category.description || "No description"}
                        </p>
                      </div>
                    </div>

                    <div className="moderator-actions">
                      <button
                        className="btn btn-outline-primary btn-sm"
                        type="button"
                        onClick={() => startEdit(category)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-outline-danger btn-sm"
                        type="button"
                        disabled={workingId === category._id}
                        onClick={() =>
                          handleDeactivate(category._id)
                        }
                      >
                        {workingId === category._id
                          ? "Working..."
                          : "Deactivate"}
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="moderator-api-note">
        Moderators can create, update, upload category images,
        and deactivate categories. Listing moderation actions
        are not available in the current Backend.
      </p>

    </main>
  );
}
