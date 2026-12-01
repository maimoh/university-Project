import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router";
import { listingsApi, reviewsApi } from "../../api";

const getErrorMessage = (error) =>
  error.response?.data?.error_message ||
  error.response?.data?.message ||
  error.message ||
  "Unable to load reviews.";

function ReviewsPage() {
  const { listingId } = useParams();
  const { currentUser, userLoading } = useOutletContext();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState("");
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [isSavingReview, setIsSavingReview] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      listingsApi.getById(listingId),
      reviewsApi.getByListing(listingId),
    ])
      .then(([listingResponse, reviewsResponse]) => {
        if (isMounted) {
          setListing(listingResponse.data.data.listing);
          setReviews(reviewsResponse.data.data.reviews);
          setErrorMessage("");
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

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await reviewsApi.create(listingId, {
        rating: Number(rating),
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      const response = await reviewsApi.getByListing(listingId);
      setReviews(response.data.data.reviews);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const isReviewOwner = (review) => {
    const reviewerId = review.reviewerId?._id ?? review.reviewerId;
    return Boolean(
      currentUser?._id &&
      String(reviewerId) === String(currentUser._id)
    );
  };

  function startEditingReview(review) {
    setEditingReviewId(review._id);
    setEditRating(Number(review.rating));
    setEditComment(review.comment || "");
  }

  async function saveReview(reviewId) {
    setErrorMessage("");
    setIsSavingReview(true);

    try {
      await reviewsApi.update(reviewId, {
        rating: Number(editRating),
        comment: editComment.trim(),
      });
      const response = await reviewsApi.getByListing(listingId);
      setReviews(response.data.data.reviews);
      setEditingReviewId("");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSavingReview(false);
    }
  }

  async function deleteReview(review) {
    if (!isReviewOwner(review)) return;

    setErrorMessage("");
    setDeletingReviewId(review._id);

    try {
      await reviewsApi.remove(review._id);
      setReviews((current) =>
        current.filter((item) => item._id !== review._id)
      );
      if (editingReviewId === review._id) {
        setEditingReviewId("");
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setDeletingReviewId("");
    }
  }

  const ownReview = reviews.find(isReviewOwner);
  const isListingOwner =
    currentUser?._id &&
    String(listing?.sellerId) === String(currentUser._id);

  const averageRating = reviews.length
    ? (
        reviews.reduce((total, review) => total + Number(review.rating), 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  if (loading) {
    return <p className="container mt-5" role="status">Loading reviews...</p>;
  }

  if (errorMessage && !listing) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">{errorMessage}</div>
        <Link to="/browse">Back to listings</Link>
      </div>
    );
  }

  return (
    <div className="reviews-page">
      <div className="reviews-container">
        <Link to={`/listings/${listingId}`}>Back to listing</Link>
        <h1>Reviews</h1>
        <h2>{listing?.title}</h2>

        {errorMessage && (
          <div className="alert alert-danger" role="alert">{errorMessage}</div>
        )}

        <div className="rating-summary">
          <h2>{averageRating} / 5</h2>
          <p>⭐ Average Rating</p>
          <span>{reviews.length} Reviews</span>
        </div>

        {!userLoading && !isListingOwner && !ownReview && (
          <div className="add-review">
            <h2>Write a Review</h2>
            <form onSubmit={handleSubmit}>
              <label htmlFor="rating">Your Rating</label>
              <select
                id="rating"
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>{value} / 5</option>
                ))}
              </select>

              <label htmlFor="comment">Your Comment</label>
              <textarea
                id="comment"
                placeholder="Write your experience..."
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                minLength={3}
                maxLength={500}
                rows="4"
                required
              />

              <button type="submit" className="submit-review" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        )}

        <div className="reviews-list">
          <h2>Reviews</h2>
          {reviews.length === 0 ? (
            <p>No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review) => {
              const reviewerName = [
                review.user?.firstName,
                review.user?.lastName,
              ].filter(Boolean).join(" ") || "Student";

              return (
                <article className="review-card" key={review._id}>
                  <h3>{reviewerName}</h3>
                  {editingReviewId === review._id ? (
                    <form
                      className="review-edit-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        saveReview(review._id);
                      }}
                    >
                      <label htmlFor={`review-rating-${review._id}`}>
                        Rating
                      </label>
                      <select
                        id={`review-rating-${review._id}`}
                        value={editRating}
                        onChange={(event) =>
                          setEditRating(Number(event.target.value))
                        }
                      >
                        {[5, 4, 3, 2, 1].map((value) => (
                          <option key={value} value={value}>
                            {value} / 5
                          </option>
                        ))}
                      </select>
                      <label htmlFor={`review-comment-${review._id}`}>
                        Comment
                      </label>
                      <textarea
                        id={`review-comment-${review._id}`}
                        value={editComment}
                        onChange={(event) => setEditComment(event.target.value)}
                        minLength={3}
                        maxLength={500}
                        required
                      />
                      <button
                        type="submit"
                        className="submit-review"
                        disabled={isSavingReview}
                      >
                        {isSavingReview ? "Saving..." : "Save Review"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary ms-2"
                        onClick={() => setEditingReviewId("")}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="review-rating">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </div>
                      <p>{review.comment}</p>
                    </>
                  )}
                  {isReviewOwner(review) && (
                    <div className="d-flex gap-2 mt-2">
                      {editingReviewId !== review._id && (
                        <button
                          type="button"
                          className="btn btn-outline-primary"
                          onClick={() => startEditingReview(review)}
                        >
                          Edit Review
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        disabled={deletingReviewId === review._id}
                        onClick={() => deleteReview(review)}
                      >
                        {deletingReviewId === review._id
                          ? "Deleting..."
                          : "Delete Review"}
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default ReviewsPage;
