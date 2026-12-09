import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./profile.css";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const PAGE_SIZE = 10;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const initialPagination = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

// ============================================
// Profile Page
// ============================================

export default function Profile() {
  const { user, updateProfile } = useAuth();

  const [searchParams] = useSearchParams();

  // ------------------------------------------
  // Active Tab
  // ------------------------------------------

  const [activeTab, setActiveTab] = useState("Profile");

  // ------------------------------------------
  // Profile Form
  // ------------------------------------------

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    university: "",
    bio: "",
  });

  // ------------------------------------------
  // Profile Image
  // ------------------------------------------

  const [profileImageFile, setProfileImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [uploadingImage, setUploadingImage] = useState(false);

  // ------------------------------------------
  // My Listings
  // ------------------------------------------

  const [listings, setListings] = useState([]);

  const [listingPagination, setListingPagination] = useState(initialPagination);

  const [loadingListings, setLoadingListings] = useState(true);

  const [loadingMoreListings, setLoadingMoreListings] = useState(false);

  // ------------------------------------------
  // Loading States
  // ------------------------------------------

  const [loadingProfile, setLoadingProfile] = useState(false);

  // ------------------------------------------
  // Messages
  // ------------------------------------------

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // 1. Profile Image Preview
  // ==========================================

  useEffect(() => {
    if (!profileImageFile) {
      setImagePreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(profileImageFile);

    setImagePreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [profileImageFile]);

  // ==========================================
  // 2. Active Tab From URL
  // ==========================================

  useEffect(() => {
    if (searchParams.get("tab") === "listings" && user?.role === "student") {
      setActiveTab("My Listings");
    } else {
      setActiveTab("Profile");
    }
  }, [searchParams, user?.role]);

  // ==========================================
  // 3. Fill Profile Form
  // ==========================================

  useEffect(() => {
    if (!user) return;

    setProfileForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      phone: user.phone || "",
      university: user.university || "",
      bio: user.bio || "",
    });
  }, [user]);

  // ==========================================
  // 4. Load My Listings
  // ==========================================

  const loadListings = useCallback(
    async (page = 1, append = false) => {
      if (user?.role !== "student") {
        setListings([]);
        setListingPagination(initialPagination);
        setLoadingListings(false);
        return;
      }

      if (append) {
        setLoadingMoreListings(true);
      } else {
        setLoadingListings(true);
      }

      setError("");

      try {
        const result = await api.listings.getAll({
          mine: true,
          page,
          limit: PAGE_SIZE,
        });

        const newListings = result.listings || [];

        // First page replaces the current results.
        if (!append) {
          setListings(newListings);
        } else {
          // Additional pages are appended without duplicates.
          setListings((current) => {
            const existingIds = new Set(
              current.map((listing) => String(listing._id)),
            );

            const uniqueListings = newListings.filter(
              (listing) => !existingIds.has(String(listing._id)),
            );

            return [...current, ...uniqueListings];
          });
        }

        setListingPagination(
          result.pagination || {
            page,
            limit: PAGE_SIZE,
            total: newListings.length,
            totalPages: Math.ceil(newListings.length / PAGE_SIZE),
            hasNextPage: false,
            hasPrevPage: page > 1,
          },
        );
      } catch (err) {
        setError(err.message || "Could not load your listings.");
      } finally {
        if (append) {
          setLoadingMoreListings(false);
        } else {
          setLoadingListings(false);
        }
      }
    },
    [user?.role],
  );

  useEffect(() => {
    loadListings(1, false);
  }, [loadListings]);

  // ==========================================
  // 5. Handle Profile Form Changes
  // ==========================================

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // ==========================================
  // 6. Select Profile Picture
  // ==========================================

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;

    // Allow choosing the same file again.
    event.target.value = "";

    if (!file) return;

    setError("");
    setSuccess("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Profile image must be 5 MB or smaller.");
      return;
    }

    setProfileImageFile(file);
  };

  // ==========================================
  // 7. Upload Profile Picture
  // ==========================================

  const handleSaveImage = async () => {
    if (!profileImageFile) {
      setError("Please select a profile picture first.");
      return;
    }

    setError("");
    setSuccess("");
    setUploadingImage(true);

    try {
      await updateProfile({
        profileImageFile,
      });

      // AuthContext updates the user after successful API response.
      setProfileImageFile(null);

      setSuccess("Profile picture updated successfully.");
    } catch (err) {
      setError(err.message || "Could not upload profile picture.");
    } finally {
      setUploadingImage(false);
    }
  };

  // ==========================================
  // 8. Save Personal Information
  // ==========================================

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoadingProfile(true);

    try {
      await updateProfile({
        ...profileForm,

        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        email: profileForm.email.trim().toLowerCase(),
        phone: profileForm.phone.trim(),
        university: profileForm.university.trim(),
        bio: profileForm.bio.trim(),
      });

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Could not update profile.");
    } finally {
      setLoadingProfile(false);
    }
  };

  // ==========================================
  // 9. Load More Listings
  // ==========================================

  const handleLoadMore = async () => {
    if (
      loadingMoreListings ||
      loadingListings ||
      !listingPagination.hasNextPage
    ) {
      return;
    }

    const nextPage = listingPagination.page + 1;

    await loadListings(nextPage, true);
  };

  // ==========================================
  // 10. Delete Listing
  // ==========================================

  const handleDelete = async (listingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this listing? This cannot be undone.",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.listings.remove(listingId);

      setListings((current) =>
        current.filter((listing) => listing._id !== listingId),
      );

      setListingPagination((current) => ({
        ...current,
        total: Math.max(0, current.total - 1),
      }));

      setSuccess("Listing permanently deleted.");
    } catch (err) {
      setError(err.message || "Could not delete listing.");
    }
  };

  // ==========================================
  // 11. User Information
  // ==========================================

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");

  const displayedImage = imagePreview || user?.profileImage;

  const avatarLetter = fullName ? fullName.charAt(0).toUpperCase() : "U";

  // ==========================================
  // 12. Render Profile
  // ==========================================

  return (
    <div className="up-dashboard">
      {/* ====================================== */}
      {/* Sidebar */}
      {/* ====================================== */}

      <aside className="up-sidebar">
        <h2 className="up-logo">UniTrade</h2>

        <nav>
          {[
            "Profile",
            ...(user?.role === "student" ? ["My Listings"] : []),
          ].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`up-nav-button ${activeTab === tab ? "active" : ""}`}
              onClick={() => {
                setActiveTab(tab);
                setError("");
                setSuccess("");
              }}
            >
              {tab}
            </button>
          ))}
        </nav>
      </aside>

      {/* ====================================== */}
      {/* Main Content */}
      {/* ====================================== */}

      <main className="up-main">
        <header className="up-header">
          <h1>{activeTab}</h1>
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

        {/* ====================================== */}
        {/* Profile Tab */}
        {/* ====================================== */}

        {activeTab === "Profile" && (
          <div className="up-profile-section">
            {/* Profile Card */}

            <section className="up-profile-card">
              {/* Profile Picture */}

              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt={`${fullName || "User"} profile picture`}
                  className="up-avatar up-avatar-image"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="up-avatar">{avatarLetter}</div>
              )}

              <h2>{fullName || "User"}</h2>

              <p>{user?.university || "University not set"}</p>

              <span className="up-role-label">{user?.role || "student"}</span>

              {/* Profile Image Upload */}

              <div
                className="up-photo-controls"
                style={{
                  marginTop: "20px",
                  display: "grid",
                  gap: "10px",
                }}
              >
                <label htmlFor="profileImage" className="up-photo-select">
                  Choose Profile Picture
                </label>

                <input
                  id="profileImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="form-control"
                  onChange={handleImageChange}
                />

                <small className="up-photo-hint">
                  JPG, PNG or WEBP. Maximum 5 MB.
                </small>

                {profileImageFile && (
                  <div
                    className="up-photo-actions"
                    style={{
                      display: "flex",
                      gap: "8px",
                      justifyContent: "center",
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleSaveImage}
                      disabled={uploadingImage}
                    >
                      {uploadingImage ? "Uploading..." : "Save Picture"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      disabled={uploadingImage}
                      onClick={() => {
                        setProfileImageFile(null);
                        setError("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Personal Information */}

            <section className="up-details-card">
              <h2>Personal Information</h2>

              <form onSubmit={handleSaveProfile}>
                <div className="up-profile-form-grid">
                  <label>
                    First name
                    <input
                      name="firstName"
                      minLength={2}
                      maxLength={25}
                      required
                      value={profileForm.firstName}
                      onChange={handleProfileChange}
                    />
                  </label>

                  <label>
                    Last name
                    <input
                      name="lastName"
                      minLength={2}
                      maxLength={25}
                      required
                      value={profileForm.lastName}
                      onChange={handleProfileChange}
                    />
                  </label>

                  <label>
                    Email
                    <input
                      name="email"
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={handleProfileChange}
                    />
                  </label>

                  <label>
                    Phone
                    <input
                      name="phone"
                      type="tel"
                      pattern="01[0125][0-9]{8}"
                      value={profileForm.phone}
                      onChange={handleProfileChange}
                      placeholder="01012345678"
                    />
                  </label>

                  <label className="up-field-wide">
                    University
                    <input
                      name="university"
                      required
                      value={profileForm.university}
                      onChange={handleProfileChange}
                    />
                  </label>

                  <label className="up-field-wide">
                    About me
                    <textarea
                      name="bio"
                      maxLength={500}
                      rows="4"
                      value={profileForm.bio}
                      onChange={handleProfileChange}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary mt-3"
                  disabled={loadingProfile}
                >
                  {loadingProfile ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </section>
          </div>
        )}

        {/* ====================================== */}
        {/* My Listings Tab */}
        {/* ====================================== */}

        {user?.role === "student" && activeTab === "My Listings" && (
          <section className="up-listings-section">
            {/* Section Header */}

            <div className="up-section-heading">
              <div>
                <h2>My Listings</h2>

                <p>Active listings published from your account.</p>

                <small className="text-muted">
                  Showing {listings.length} of {listingPagination.total}{" "}
                  listings
                </small>
              </div>

              <Link className="btn btn-primary" to="/create">
                + Create Listing
              </Link>
            </div>

            {/* Loading First Page */}

            {loadingListings ? (
              <div className="page-state">Loading your listings...</div>
            ) : listings.length === 0 ? (
              /* Empty State */

              <div className="up-empty-state">
                <h3>No active listings yet</h3>

                <p>Your published items will appear here.</p>

                <Link to="/create" className="btn btn-primary">
                  Create your first listing
                </Link>
              </div>
            ) : (
              <>
                {/* Listings Grid */}
                

                <div className="up-products-grid">
                  {listings.map((listing) => (
                    <Link
                        to={`/product/${listing._id}`}>
                    <article className="up-product-card" key={listing._id}>
                      {listing.images?.[0] && (
                        <img
                          className="up-listing-thumb"
                          src={listing.images[0]}
                          alt={listing.title}
                          loading="lazy"
                        />
                      )}

                      <h4>{listing.title.split(/\s+/)
                          .slice(0, 2)
                          .join(" ")}</h4>

                      <p className="up-price">
                        {Number(listing.price).toLocaleString()} EGP
                      </p>

                      
                       <div className="up-listing-description">
                      
                        {listing.description
                          ?.split(/\s+/)
                          .slice(0, 10)
                          .join(" ")}
                        {listing.description?.trim().split(/\s+/).length > 10 &&
                          "..."}
                      
</div>
                      <div className="up-listing-actions">
                        <Link
                          className="btn btn-sm btn-outline-primary"
                          to={`/product/${listing._id}`}
                        >
                          View
                        </Link>

                        <Link
                          className="btn btn-sm btn-outline-secondary"
                          to={`/create/${listing._id}`}
                        >
                          Edit
                        </Link>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          type="button"
                          onClick={() => handleDelete(listing._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                    </Link>
                  ))}
                </div>
                

                {/* Load More */}

                {listingPagination.hasNextPage && (
                  <div
                    className="ut-load-more"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "10px",
                      margin: "30px 0",
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleLoadMore}
                      disabled={loadingMoreListings}
                    >
                      {loadingMoreListings
                        ? "Loading more..."
                        : "Load More Listings"}
                    </button>

                    <small className="text-muted">
                      Showing {listings.length} of {listingPagination.total}{" "}
                      listings
                    </small>
                  </div>
                )}

                {/* All Listings Loaded */}

                {!listingPagination.hasNextPage && (
                  <p className="text-muted text-center mt-4">
                    You've reached the end of your listings.
                  </p>
                )}
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
