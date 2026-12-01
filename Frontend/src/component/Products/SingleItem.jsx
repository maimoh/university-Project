import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router";
import { listingsApi } from "../../api";

const getErrorMessage = (error) =>
  error.response?.data?.error_message ||
  error.response?.data?.message ||
  error.message ||
  "Unable to load this listing.";

function SingleItem() {
  const { listingId } = useParams();
  const { addToCart } = useOutletContext();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    listingsApi.getById(listingId)
      .then((response) => {
        if (isMounted) {
          setListing(response.data.data.listing);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setErrorMessage(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [listingId]);

  if (loading) {
    return <p className="container mt-5" role="status">Loading listing...</p>;
  }

  if (errorMessage || !listing) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {errorMessage || "Listing not found."}
        </div>
        <Link to="/browse">Back to listings</Link>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <Link className="btn btn-secondary mb-4" to="/browse">
        Back to listings
      </Link>

      <div className="card shadow p-4">
        {listing.images?.[0] && (
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="img-fluid mb-3"
          />
        )}
        <h1>{listing.title}</h1>
        <h2 className="text-primary">{listing.price} EGP</h2>
        <p><strong>Condition:</strong> {listing.condition}</p>
        <p>{listing.description}</p>

        <div className="d-flex gap-2">
          <button
            className="btn btn-primary"
            onClick={() => addToCart(listing._id)}
          >
            Add to Cart
          </button>
          <Link className="btn btn-outline-primary" to={`/reviews/${listing._id}`}>
            View Reviews
          </Link>
        </div>
      </div>
    </div>
  );
}

export default SingleItem;
