import { useState } from "react";
import { Link } from "react-router";

export default function ItemCard({ item, categoryName, onAdd }) {
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const image = item.images?.[0];

  const handleAdd = async () => {
    setError("");
    setAdding(true);
    try {
      await onAdd?.(item);
    } catch (err) {
      setError(err.message || "Could not add this listing to your cart.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="ut-card">
      <Link to={`/product/${item._id}`} className="ut-card-image-link">
        <div className="ut-cover">
          {image ? <img src={image} alt={item.title} loading="lazy" /> : <span>No image provided</span>}
        </div>
      </Link>
      <div className="ut-card-body">
        <small className="ut-category-label">{categoryName || "University listing"}</small>
        <h3><Link to={`/product/${item._id}`}>{item.title}</Link></h3>
        <div className="ut-price">{Number(item.price).toLocaleString()} EGP</div>
        <p className="ut-condition">Condition: {String(item.condition || "").replaceAll("_", " ")}</p>
        {error && <p className="ut-inline-error">{error}</p>}
        {onAdd && (
          <button className="ut-btn ut-btn-primary w-100" type="button" onClick={handleAdd} disabled={adding}>
            {adding ? "Adding..." : "Add to Cart"}
          </button>
        )}
        <Link to={`/reviews/${item._id}`} className="ut-review-link">View reviews / Add review</Link>
      </div>
    </article>
  );
}
