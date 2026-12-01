
import { useEffect, useState } from "react";
import { usersApi } from "../../api";
import "./profile.css";

function Profile() {
  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [products, setProducts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("unitrade_products")) || [];
    } catch {
      return [];
    }
  });

  const [showProductForm, setShowProductForm] = useState(false);
  const [activeTab, setActiveTab] = useState("Profile");

  const [productForm, setProductForm] = useState({
    name: "",
    category: "",
    price: "",
    description: "",
  });

  useEffect(() => {
    let isMounted = true;

    usersApi.getProfile()
      .then((response) => {
        if (isMounted) {
          setUser(response.data.data.user);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setProfileError(
            error.response?.data?.error_message ||
              error.response?.data?.message ||
              "Unable to load your profile. Please log in and try again."
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setProfileLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("unitrade_products", JSON.stringify(products));
  }, [products]);

  function handleProductChange(e) {
    const { name, value } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  }

  function addProduct(e) {
    e.preventDefault();

    const newProduct = {
      id: Date.now(),
      ...productForm,
    };

    setProducts((prev) => [...prev, newProduct]);

    setProductForm({
      name: "",
      category: "",
      price: "",
      description: "",
    });

    setShowProductForm(false);
  }

  function deleteProduct(id) {
    setProducts((prev) => prev.filter((product) => product.id !== id));
  }

  return (
    <div className="up-dashboard">
      <aside className="up-sidebar">
        <h2 className="up-logo">UniTrade</h2>

        <nav>
          {["Profile", "My Listings", "Favorites", "Orders"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`up-nav-button ${
                activeTab === tab ? "active" : ""
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </aside>

      <main className="up-main">
        <header className="up-header">
          <h1>{activeTab}</h1>
        </header>

        {activeTab === "Profile" && (
          profileLoading ? (
            <p role="status">Loading profile...</p>
          ) : profileError ? (
            <div className="alert alert-danger" role="alert">
              {profileError}
            </div>
          ) : user ? (
            <section className="up-profile-section">
              <div className="up-profile-card">
                <div className="up-avatar">
                  {user.firstName?.charAt(0).toUpperCase() || "?"}
                </div>

                <h2>
                  {[user.firstName, user.lastName].filter(Boolean).join(" ")}
                </h2>
                <p>{user.university}</p>
              </div>

              <div className="up-details-card">
                <h2>Personal Information</h2>

                <p>
                  <strong>First name:</strong> {user.firstName}
                </p>
                <p>
                  <strong>Last name:</strong> {user.lastName}
                </p>
                <p>
                  <strong>Email:</strong> {user.email}
                </p>
                <p>
                  <strong>Phone:</strong> {user.phone || "Not provided"}
                </p>
                <p>
                  <strong>University:</strong> {user.university}
                </p>
              </div>
            </section>
          ) : null
        )}

        {activeTab === "My Listings" && (
          <section className="up-listings-section">
            <div className="up-section-heading">
              <h2>My Products</h2>

              <button
                type="button"
                className="up-primary-button"
                onClick={() => setShowProductForm(true)}
              >
                + Add Product
              </button>
            </div>

            {products.length === 0 ? (
              <div className="up-empty-state">
                <h3>No products yet</h3>
                <p>Your products will appear here after you add them.</p>
              </div>
            ) : (
              <div className="up-products-grid">
                {products.map((product) => (
                  <div className="up-product-card" key={product.id}>
                    <h3>{product.name}</h3>
                    <p>{product.category}</p>
                    <p className="up-price">{product.price} EGP</p>
                    <p>{product.description}</p>

                    <button
                      type="button"
                      className="up-delete-button"
                      onClick={() => deleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "Favorites" && (
          <div className="up-empty-state">
            <h3>No favorites yet</h3>
            <p>Your favorite products will appear here.</p>
          </div>
        )}

        {activeTab === "Orders" && (
          <div className="up-empty-state">
            <h3>No orders yet</h3>
            <p>Your orders will appear here.</p>
          </div>
        )}
      </main>

      {/* ADD PRODUCT MODAL */}
      {showProductForm && (
        <div
          className="up-modal-overlay"
          onClick={() => setShowProductForm(false)}
        >
          <div
            className="up-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="up-close-button"
              onClick={() => setShowProductForm(false)}
            >
              ×
            </button>

            <h2>Add New Product</h2>

            <form onSubmit={addProduct}>
              <label>Product Name</label>
              <input
                type="text"
                name="name"
                value={productForm.name}
                onChange={handleProductChange}
                placeholder="Enter product name"
                required
              />

              <label>Category</label>
              <input
                type="text"
                name="category"
                value={productForm.category}
                onChange={handleProductChange}
                placeholder="Enter category"
                required
              />

              <label>Price (EGP)</label>
              <input
                type="number"
                name="price"
                value={productForm.price}
                onChange={handleProductChange}
                placeholder="Enter price"
                min="0"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={productForm.description}
                onChange={handleProductChange}
                placeholder="Describe your product"
                rows="3"
              />

              <button type="submit" className="up-primary-button up-save-button">
                Add Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
