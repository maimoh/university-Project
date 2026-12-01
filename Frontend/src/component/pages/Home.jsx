import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { MoveRight } from "lucide-react";
import {
  categoriesApi,
  getAccessToken,
  listingsApi,
} from "../../api";
import heroImage from "../../assets/hero.png";

const getCollection = (response, key) => {
  const data = response?.data?.data ?? response?.data;

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.[key])) {
    return data[key];
  }

  throw new Error(`Unexpected ${key} response from the server.`);
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.error_message ||
  error.response?.data?.message ||
  error.message ||
  fallback;

const getCreatedAtTime = (listing) => {
  const timestamp = Date.parse(listing.createdAt ?? "");
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

export default function Home() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [latestListings, setLatestListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(
    () => Boolean(getAccessToken()),
  );
  const [listingsError, setListingsError] = useState("");

  useEffect(() => {
    let isMounted = true;

    categoriesApi.getAll()
      .then((response) => {
        const categoryList = getCollection(response, "categories")
          .filter((category) => category && typeof category === "object");
        if (isMounted) {
          setCategories(categoryList);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setCategoriesError(
            getErrorMessage(error, "Unable to load categories."),
          );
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

  useEffect(() => {
    if (!getAccessToken()) {
      return undefined;
    }

    let isMounted = true;

    listingsApi.getAll()
      .then((response) => {
        const listings = getCollection(response, "listings")
          .filter((listing) => listing && typeof listing === "object")
          .sort((a, b) => getCreatedAtTime(b) - getCreatedAtTime(a))
          .slice(0, 8);

        if (isMounted) {
          setLatestListings(listings);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setListingsError(
            getErrorMessage(error, "Unable to load the latest listings."),
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setListingsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="ut-page">
      <section className="row align-items-center ut-hero">
        <div className="col-md-7 ut-hero-text">
          <h1>UniTrade</h1>
          <h2>Campus Marketplace</h2>
          <h3>Buy. Sell. Exchange. Review.</h3>
          <p>A student-only marketplace for textbooks, electronics and more.</p>
          <button
            className="ut-btn ut-btn-primary"
            onClick={() => navigate("/browse")}
          >
            Start Browsing <MoveRight size={18} />
          </button>
        </div>
        <div className="col-md-5 ut-hero-art" aria-hidden="true">
          <img src={heroImage} alt="" />
        </div>
      </section>

      <section className="ut-categories">
        <div className="ut-section-head">
          <h4>Popular Categories</h4>
          <Link to="/browse">
            View All <MoveRight size={16} />
          </Link>
        </div>

        {categoriesError ? (
          <div className="alert alert-danger" role="alert">
            {categoriesError}
          </div>
        ) : categoriesLoading ? (
          <p role="status">Loading categories...</p>
        ) : categories.length ? (
          <div className="ut-cat-row">
            {categories.map((category) => {
              const categoryId = category._id ?? category.id;
              const categoryName = category.name ?? category.label;

              if (!categoryName) {
                return null;
              }

              return (
                <button
                  key={categoryId ?? categoryName}
                  className="ut-cat ut-cat-sm"
                  disabled={!categoryId}
                  onClick={() =>
                    navigate(
                      `/browse?categoryId=${encodeURIComponent(categoryId)}`,
                    )
                  }
                >
                  <MoveRight size={18} aria-hidden="true" />
                  <span>{categoryName}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-muted">No categories available.</p>
        )}

        <button
          className="ut-btn ut-btn-primary"
          onClick={() => navigate("/create-item")}
        >
          + Sell an Item
        </button>
      </section>

      <section className="ut-latest">
        <div className="ut-section-head">
          <h4>Latest Items</h4>
          <Link to="/browse">
            View All <MoveRight size={16} />
          </Link>
        </div>

        {listingsError ? (
          <div className="alert alert-danger" role="alert">
            {listingsError}
          </div>
        ) : listingsLoading ? (
          <p role="status">Loading latest listings...</p>
        ) : !getAccessToken() ? (
          <p className="text-muted">
            <Link to="/login">Sign in</Link> to see the latest listings.
          </p>
        ) : latestListings.length ? (
          <div className="ut-mini-grid">
            {latestListings.map((listing) => {
              const listingId = listing._id ?? listing.id;

              if (!listingId) {
                return null;
              }

              const image = Array.isArray(listing.images)
                ? listing.images[0]
                : null;

              return (
                <Link
                  key={listingId}
                  to={`/listings/${listingId}`}
                  className="ut-mini-card"
                >
                  <div className="ut-mini-img">
                    {image ? (
                      <img src={image} alt={listing.title} />
                    ) : (
                      <span>{listing.title || "Listing"}</span>
                    )}
                  </div>
                  <h6>{listing.title || "Untitled listing"}</h6>
                  <div className="ut-price">
                    {listing.price ?? "—"} EGP
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-muted">No items yet.</p>
        )}
      </section>
    </main>
  );
}
