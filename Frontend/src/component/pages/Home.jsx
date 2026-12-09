
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../../services/api";

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const result = await api.listings.getAll({
          page: 1,
          limit: 8,
        });

        if (active) {
          setListings(result.listings || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load products.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="ut-home">

      {/* Hero Section */}
      <section className="ut-hero">
        <div className="ut-hero-content">
          <p className="eyebrow">WELCOME TO UNITRADE</p>

          <h1>
            Buy and Sell Within Your University
          </h1>

          <p>
            Find affordable books, electronics and everything
            you need from fellow students.
          </p>

          <Link to="/browse" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="ut-featured">

        <div className="ut-home-heading">
          <div>
            <h2>Featured Products</h2>
            <p>Discover products listed by students.</p>
          </div>

          <Link to="/browse">
            View All Products →
          </Link>
        </div>

        {loading ? (
          <div className="page-state">
            Loading products...
          </div>
        ) : error ? (
          <div className="alert alert-danger">
            {error}
          </div>
        ) : listings.length === 0 ? (
          <div className="page-state">
            No products available yet.
          </div>
        ) : (

          <div className="ut-home-grid">

            {listings.map((listing) => {
              const words =
                listing.description?.trim().split(/\s+/) || [];

              return (
                <article
                  className="ut-home-card"
                  key={listing._id}
                >

                  <Link
                    to={`/product/${listing._id}`}
                    className="ut-home-image-link"
                  >
                    {listing.images?.[0] ? (
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="ut-home-image"
                      />
                    ) : (
                      <div className="ut-home-placeholder">
                        No Image
                      </div>
                    )}
                  </Link>

                  <div className="ut-home-card-body">

                    <Link
                      to={`/product/${listing._id}`}
                      className="ut-home-title"
                    >
                      {listing.title}
                    </Link>

                    <p className="ut-home-price">
                      {Number(listing.price).toLocaleString()} EGP
                    </p>

                    <p className="ut-home-description">
                      {words.slice(0, 10).join(" ")}
                      {words.length > 10 && "..."}
                    </p>

                    <Link
                      to={`/product/${listing._id}`}
                      className="btn btn-outline-primary w-100"
                    >
                      View Product
                    </Link>

                  </div>
                </article>
              );
            })}

          </div>
        )}

      </section>

    </main>
  );
}
