
import { Link } from "react-router";
import { Star } from "lucide-react";

export default function ItemCard({ item, onAdd }) {
  return (
    <article className="ut-card">
      <div className="ut-cover">
        {item.images?.[0] ? (
          <img src={item.images[0]} alt={item.title} />
        ) : (
          <span className="p-2">{item.title}</span>
        )}
      </div>

      <h6>{item.title}</h6>

      <div className="ut-price">{item.price} EGP</div>

      <Link to={`/reviews/${item._id}`} className="ut-rating">
        <Star color="yellow" />
        <small>Read reviews</small>
      </Link>

      <button
        className="ut-btn ut-btn-primary w-100"
        onClick={() => onAdd?.(item._id)}
      >
        Add to Cart
      </button>

      <Link
        to={`/listings/${item._id}`}
        className="ut-btn ut-btn-primary w-100"
      >
        View Listing
      </Link>
    </article>
  );
}
