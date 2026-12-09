import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useOutletContext } from "react-router";
import { api } from "../../services/api";

export default function SingleItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useOutletContext();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    api.listings
      .getById(id)
      .then((result) => {
        if (active) setListing(result.listing);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    setError("");
    setAdding(true);
    try {
      await addToCart(listing);
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div className="page-state">Loading listing...</div>;
  if (!listing) {
    return (
      <main className="ut-content-page">
        <div className="alert alert-warning">
          {error || "Listing not found."}
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/browse")}>
          Back to browse
        </button>
      </main>
    );
  }

  return (
    <main className="ut-content-page">
      <button
        className="btn btn-outline-secondary mb-4"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>
      {error && <div className="alert alert-danger">{error}</div>}
      <article className="ut-product-detail">
        <div className="ut-detail-images">
          {listing.images?.length ? (
            listing.images.map((image, index) => (
              <img
                key={`${image}-${index}`}
                src={image}
                alt={`${listing.title} ${index + 1}`}
              />
            ))
          ) : (
            <div className="ut-detail-placeholder">No images available</div>
          )}
        </div>
        <div className="ut-detail-copy">
          <p className="eyebrow">UNIVERSITY LISTING</p>
          <h1>{listing.title}</h1>
          <div className="ut-detail-price">
            {Number(listing.price).toLocaleString()} EGP
          </div>
          <p>
            <strong>Condition:</strong>{" "}
            {String(listing.condition || "").replaceAll("_", " ")}
          </p>
          <p>
            <strong>Status:</strong> {listing.status}
          </p>
          <hr />
          <h2>Description</h2>
          <p className="description">
            {listing.description?.split(" ").slice(0, 10).join(" ")}
            {listing.description?.split(" ").length > 10 && "..."}
          </p>
          {listing.status === "active" ? (
            <button
              className="btn btn-primary w-100"
              type="button"
              onClick={handleAddToCart}
              disabled={adding}
            >
              {adding ? "Adding..." : "Add to Cart"}
            </button>
          ) : (
            <div className="alert alert-secondary">
              This listing is not available for purchase.
            </div>
          )}
          <Link
            className="ut-detail-review-link"
            to={`/reviews/${listing._id}`}
          >
            Read reviews or write a review
          </Link>
        </div>
      </article>
    </main>
  );
}
