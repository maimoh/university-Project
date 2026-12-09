import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function ReviewsPage() {
  const { productId } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [listingResult, reviewResult] = await Promise.all([
        api.listings.getById(productId),
        api.reviews.getForListing(productId),
      ]);
      setListing(listingResult.listing);
      setReviews(reviewResult.reviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => { loadData(); }, [loadData]);

  const myReview = reviews.find((review) => String(review.reviewerId) === String(user?._id));
  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length).toFixed(1)
    : "0.0";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = { rating: Number(rating), ...(comment.trim() ? { comment: comment.trim() } : {}) };
      if (editingId) await api.reviews.update(editingId, payload);
      else await api.reviews.create(productId, payload);
      setEditingId(null);
      setRating(5);
      setComment("");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (review) => {
    setEditingId(review._id);
    setRating(review.rating);
    setComment(review.comment || "");
  };

  const deleteReview = async (reviewId) => {
    setError("");
    try {
      await api.reviews.remove(reviewId);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="page-state">Loading reviews...</div>;
  if (!listing) return <main className="ut-content-page"><div className="alert alert-warning">{error || "Listing not found."}</div><Link to="/browse">Back to listings</Link></main>;

  return (
    <main className="ut-content-page">
      <div className="ut-content-heading">
        <p className="eyebrow">STUDENT FEEDBACK</p>
        <h1>Reviews</h1>
        <p>{listing.title}</p>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      <section className="ut-rating-summary">
        <strong>{averageRating} / 5</strong>
        <span>★ Average rating · {reviews.length} review(s)</span>
      </section>
      {!myReview && (
        <section className="ut-review-form-card">
          <h2>Write a review</h2>
          <form onSubmit={handleSubmit}>
            <label className="form-label">Your rating</label>
            <div className="ut-rating-picker" role="group" aria-label="Choose a rating">
              {[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} className={value <= rating ? "selected" : ""} onClick={() => setRating(value)} aria-label={`${value} stars`}>★</button>)}
            </div>
            <label className="form-label" htmlFor="review-comment">Comment (optional)</label>
            <textarea id="review-comment" className="form-control mb-3" rows="4" minLength={3} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Share your experience (3–500 characters if provided)" />
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Saving..." : "Submit review"}</button>
          </form>
        </section>
      )}
      {myReview && <div className="alert alert-info">You have already reviewed this listing. You can edit or delete your review below.</div>}
      <section className="ut-reviews-list">
        <h2>Customer reviews</h2>
        {!reviews.length ? <p>No reviews yet.</p> : reviews.map((review) => {
          const reviewOwner = review.user || {};
          const isMine = String(review.reviewerId) === String(user?._id);
          return (
            <article className="ut-review-card" key={review._id}>
              <div className="ut-review-card-top">
                <div>
                  <strong>{[reviewOwner.firstName, reviewOwner.lastName].filter(Boolean).join(" ") || "Student"}</strong>
                  <div className="ut-review-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
                </div>
                <small>{review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}</small>
              </div>
              {review.comment && <p>{review.comment}</p>}
              {isMine && <div className="ut-review-actions"><button className="btn btn-sm btn-outline-primary" onClick={() => startEdit(review)}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => deleteReview(review._id)}>Delete</button></div>}
            </article>
          );
        })}
      </section>
      {editingId && (
        <section className="ut-review-form-card">
          <h2>Edit your review</h2>
          <form onSubmit={handleSubmit}>
            <div className="ut-rating-picker">{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} className={value <= rating ? "selected" : ""} onClick={() => setRating(value)}>★</button>)}</div>
            <textarea className="form-control mb-3" rows="4" minLength={3} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} />
            <button className="btn btn-primary me-2" type="submit" disabled={submitting}>Save changes</button>
            <button className="btn btn-outline-secondary" type="button" onClick={() => { setEditingId(null); setRating(5); setComment(""); }}>Cancel</button>
          </form>
        </section>
      )}
    </main>
  );
}
