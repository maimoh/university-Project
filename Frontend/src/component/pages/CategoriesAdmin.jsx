import { useEffect, useState } from "react";
import { categoriesApi } from "../../api";

const EMPTY_FORM = {
  name: "",
  description: "",
  image: "",
};

const getErrorMessage = (error) =>
  error.response?.data?.error_message ||
  error.response?.data?.message ||
  error.message ||
  "Unable to manage categories.";

export default function CategoriesAdmin() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    categoriesApi.getAll()
      .then((response) => {
        if (isMounted) {
          setCategories(response.data.data.categories);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setErrorMessage(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEditing(category) {
    setEditingCategoryId(category._id);
    setForm({
      name: category.name ?? "",
      description: category.description ?? "",
      image: category.image ?? "",
    });
    setErrorMessage("");
    setSuccessMessage("");
  }

  function resetForm() {
    setEditingCategoryId("");
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);

    const categoryData = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      image: form.image.trim() || undefined,
    };

    try {
      if (editingCategoryId) {
        const response = await categoriesApi.update(
          editingCategoryId,
          categoryData
        );
        const updatedCategory = response.data.data.category;
        setCategories((current) =>
          current.map((category) =>
            category._id === editingCategoryId
              ? updatedCategory
              : category
          )
        );
        setSuccessMessage("Category updated successfully.");
      } else {
        const response = await categoriesApi.create(categoryData);
        setCategories((current) => [
          ...current,
          response.data.data.category,
        ].sort((a, b) => a.name.localeCompare(b.name)));
        setSuccessMessage("Category created successfully.");
      }

      resetForm();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function removeCategory(category) {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await categoriesApi.remove(category._id);
      setCategories((current) =>
        current.filter((item) => item._id !== category._id)
      );
      if (editingCategoryId === category._id) {
        resetForm();
      }
      setSuccessMessage(`"${category.name}" was deactivated.`);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  return (
    <main className="container py-5">
      <h1>Category Management</h1>
      <p className="text-muted">Create, edit, or deactivate active categories.</p>

      {errorMessage && (
        <div className="alert alert-danger" role="alert">{errorMessage}</div>
      )}
      {successMessage && (
        <div className="alert alert-success" role="status">{successMessage}</div>
      )}

      <section className="card p-4 mb-4">
        <h2 className="h4">
          {editingCategoryId ? "Edit category" : "Create category"}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="category-name">Name</label>
            <input
              className="form-control"
              id="category-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              minLength={2}
              maxLength={50}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="category-description">
              Description (optional)
            </label>
            <textarea
              className="form-control"
              id="category-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              maxLength={200}
              rows={3}
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="category-image">
              Image URL (optional)
            </label>
            <input
              className="form-control"
              id="category-image"
              name="image"
              type="url"
              value={form.image}
              onChange={handleChange}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            {isSaving
              ? "Saving..."
              : editingCategoryId
                ? "Save changes"
                : "Create category"}
          </button>
          {editingCategoryId && (
            <button
              type="button"
              className="btn btn-outline-secondary ms-2"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      <section>
        <h2 className="h4">Active categories</h2>
        {isLoading ? (
          <p role="status">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p>No active categories found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Description</th>
                  <th scope="col">Image</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category._id}>
                    <td>{category.name}</td>
                    <td>{category.description || "—"}</td>
                    <td>
                      {category.image ? (
                        <a
                          href={category.image}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View image
                        </a>
                      ) : "—"}
                    </td>
                    <td className="text-nowrap">
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm me-2"
                        onClick={() => startEditing(category)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => removeCategory(category)}
                      >
                        Deactivate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
