import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { categoriesApi, listingsApi } from "../../api";
import ImageUpload from "./ImageUpload";

const conditions = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

const getErrorMessage = (error) =>
  error.response?.data?.error_message ||
  error.response?.data?.message ||
  error.message ||
  "Unable to publish the listing.";

const getCategories = (response) => {
  const data = response?.data?.data ?? response?.data;
  const categories = Array.isArray(data) ? data : data?.categories;

  if (!Array.isArray(categories)) {
    throw new Error("Unexpected categories response from the server.");
  }

  return categories.filter(
    (category) =>
      category &&
      typeof category === "object" &&
      (category._id || category.id) &&
      category.name,
  );
};

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

function CreateItemPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    categoryId: "",
    price: "",
    condition: "",
    description: "",
    images: [""],
  });

  useEffect(() => {
    let isMounted = true;

    categoriesApi.getAll()
      .then((response) => {
        const categoryList = getCategories(response);
        if (isMounted) {
          setCategories(categoryList);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setCategoriesError(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (isMounted) {
          setCategoriesLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
    setErrorMessage("");
  };

  const handleImagesChange = (images) => {
    setFormData((previous) => ({
      ...previous,
      images,
    }));
    setErrorMessage("");
  };

  const handlePublish = async () => {
    const title = formData.title.trim();
    const description = formData.description.trim();
    const price = Number(formData.price);
    const images = Array.isArray(formData.images)
      ? formData.images.map((image) => image.trim())
      : [];
    const categoryExists = categories.some(
      (category) =>
        String(category._id ?? category.id) === formData.categoryId,
    );

    if (title.length < 5 || title.length > 100) {
      setErrorMessage("Product name must be between 5 and 100 characters.");
      return;
    }

    if (!categoryExists) {
      setErrorMessage("Please select an available category.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setErrorMessage("Price must be greater than zero.");
      return;
    }

    if (description.length < 20 || description.length > 1000) {
      setErrorMessage("Description must be between 20 and 1000 characters.");
      return;
    }

    if (!conditions.some((condition) => condition.value === formData.condition)) {
      setErrorMessage("Please select a valid product condition.");
      return;
    }

    if (
      images.length < 1 ||
      images.length > 5 ||
      images.some((image) => !isHttpUrl(image))
    ) {
      setErrorMessage(
        "Enter between 1 and 5 valid HTTP or HTTPS image URLs.",
      );
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await listingsApi.create({
        title,
        description,
        categoryId: formData.categoryId,
        price,
        condition: formData.condition,
        images,
      });

      navigate("/browse", {
        replace: true,
        state: { successMessage: "Listing published successfully." },
      });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="ut-page create-item-page">
      <div className="create-item-container">
        <h1>Create New Item</h1>

        <p className="create-subtitle">
          Add a new product and share it with other students.
        </p>

        <div className="create-item-card">
          <form
            className="create-item-form"
            onSubmit={(event) => {
              event.preventDefault();
              handlePublish();
            }}
          >
            {categoriesError && (
              <div className="alert alert-danger" role="alert">
                {categoriesError}
              </div>
            )}
            {errorMessage && (
              <div className="alert alert-danger" role="alert">
                {errorMessage}
              </div>
            )}

            <div className="create-item-field">
              <label htmlFor="listing-title" className="form-label">
                Product Name
              </label>
              <input
                className="form-control"
                id="listing-title"
                type="text"
                name="title"
                placeholder="Enter product name"
                minLength="5"
                maxLength="100"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="create-item-field">
              <label htmlFor="listing-category" className="form-label">
                Category
              </label>
              <select
                className="form-select"
                id="listing-category"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                disabled={categoriesLoading || Boolean(categoriesError)}
                required
              >
                <option value="">
                  {categoriesLoading
                    ? "Loading categories..."
                    : "Select a category"}
                </option>
                {categories.map((category) => {
                  const categoryId = category._id ?? category.id;
                  return (
                    <option key={categoryId} value={categoryId}>
                      {category.name}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="create-item-field">
              <label htmlFor="listing-condition" className="form-label">
                Condition
              </label>
              <select
                className="form-select"
                id="listing-condition"
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                required
              >
                <option value="">Select condition</option>
                {conditions.map((condition) => (
                  <option key={condition.value} value={condition.value}>
                    {condition.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="create-item-field">
              <label htmlFor="listing-price" className="form-label">
                Price (EGP)
              </label>
              <input
                className="form-control"
                id="listing-price"
                type="number"
                name="price"
                placeholder="Enter price"
                min="1"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="create-item-field">
              <label htmlFor="listing-description" className="form-label">
                Description
              </label>
              <textarea
                className="form-control"
                id="listing-description"
                name="description"
                placeholder="Describe your product..."
                rows="4"
                minLength="20"
                maxLength="1000"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <ImageUpload
              images={formData.images}
              onChange={handleImagesChange}
            />

            <button
              type="submit"
              className="ut-btn ut-btn-primary publish-button"
              disabled={isSubmitting || categoriesLoading || Boolean(categoriesError)}
            >
              {isSubmitting ? "Publishing..." : "Publish Item"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default CreateItemPage;
