
import { useEffect, useRef, useState } from "react";
import {
  useSearchParams,
  useOutletContext
} from "react-router";

import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import Filters from "../ItemList/Filters";
import ResultsHeader from "../ItemList/ResultsHeader";
import ItemsGrid from "../ItemList/ItemsGrid";

const PRICE_MAX = 20000;
const PAGE_SIZE = 10;

const emptyPagination = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false
};

export default function Browse() {
  const [params, setParams] = useSearchParams();

  const { addToCart } = useOutletContext();

  const { user } = useAuth();

  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);

  const [pagination, setPagination] = useState(emptyPagination);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [error, setError] = useState("");

  // Prevent older requests from overwriting newer filters.
  const requestVersion = useRef(0);

  // ==========================================
  // URL Filters
  // ==========================================

  const query = params.get("q") ?? "";
  const normalizedQuery = query.trim();

  const searchTooShort = normalizedQuery.length === 1;

  const categoryId = params.get("category") ?? "";

  const minParam = params.get("min");
  const maxParam = params.get("max");

  const sort = params.get("sort") ?? "newest";

  const min = minParam ? Number(minParam) : 0;
  const max = maxParam ? Number(maxParam) : PRICE_MAX;

  // ==========================================
  // Load Categories
  // ==========================================

  useEffect(() => {
    let active = true;

    api.categories.getAll()
      .then((result) => {
        if (active) {
          setCategories(result.categories || []);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // Load First Page
  // Every Filter Change Starts From Page 1
  // ==========================================

  useEffect(() => {
    let active = true;

    const currentRequest = ++requestVersion.current;

    const loadListings = async () => {
      setError("");
      setLoadingMore(false);

      if (searchTooShort) {
        setListings([]);
        setPagination(emptyPagination);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const result = await api.listings.getAll({
          page: 1,
          limit: PAGE_SIZE,

          search: normalizedQuery || undefined,
          categoryId: categoryId || undefined,

          minPrice: minParam || undefined,
          maxPrice: maxParam || undefined,

          sort
        });

        if (!active || currentRequest !== requestVersion.current) {
          return;
        }

        setListings(result.listings || []);

        setPagination(
          result.pagination || emptyPagination
        );
      } catch (err) {
        if (active && currentRequest === requestVersion.current) {
          setError(err.message);
          setListings([]);
          setPagination(emptyPagination);
        }
      } finally {
        if (active && currentRequest === requestVersion.current) {
          setLoading(false);
        }
      }
    };

    loadListings();

    return () => {
      active = false;
    };
  }, [
    normalizedQuery,
    searchTooShort,
    categoryId,
    minParam,
    maxParam,
    sort
  ]);

  // ==========================================
  // Update URL Filters
  // ==========================================

  const updateParams = (changes) => {
    const next = new URLSearchParams(params);

    Object.entries(changes).forEach(([key, value]) => {
      if (
        value === null ||
        value === undefined ||
        value === ""
      ) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });

    setParams(next);
  };

  // ==========================================
  // Load More Listings
  // ==========================================

  const handleLoadMore = async () => {
    if (
      loadingMore ||
      loading ||
      !pagination.hasNextPage ||
      searchTooShort
    ) {
      return;
    }

    const currentRequest = requestVersion.current;
    const nextPage = pagination.page + 1;

    setLoadingMore(true);
    setError("");

    try {
      const result = await api.listings.getAll({
        page: nextPage,
        limit: PAGE_SIZE,

        search: normalizedQuery || undefined,
        categoryId: categoryId || undefined,

        minPrice: minParam || undefined,
        maxPrice: maxParam || undefined,

        sort
      });

      // Ignore stale results if filters changed.
      if (currentRequest !== requestVersion.current) {
        return;
      }

      const newListings = result.listings || [];

      // Prevent duplicate listings.
      setListings((current) => {
        const existingIds = new Set(
          current.map((listing) => String(listing._id))
        );

        const uniqueNewListings = newListings.filter(
          (listing) =>
            !existingIds.has(String(listing._id))
        );

        return [
          ...current,
          ...uniqueNewListings
        ];
      });

      setPagination(
        result.pagination || emptyPagination
      );

    } catch (err) {
      if (currentRequest === requestVersion.current) {
        setError(err.message);
      }
    } finally {
      if (currentRequest === requestVersion.current) {
        setLoadingMore(false);
      }
    }
  };

  // ==========================================
  // Render
  // ==========================================

  return (
    <main className="ut-items-page">

      <div className="ut-page-heading">
        <div>
          <p className="eyebrow">
            UNIVERSITY MARKETPLACE
          </p>

          <h1>Find what you need</h1>

          <p>
            Discover listings shared by other students.
          </p>
        </div>
      </div>

      <div className="ut-items">

        {/* Filters */}
        <Filters
          categories={categories}
          applied={{
            categoryId,
            min,
            max
          }}
          priceMax={PRICE_MAX}
          onApply={(filters) => updateParams({
            category: filters.categoryId || null,
            min: filters.min > 0 ? filters.min : null,
            max: filters.max < PRICE_MAX ? filters.max : null
          })}
          onReset={() => updateParams({
            category: null,
            min: null,
            max: null
          })}
        />

        {/* Results */}
        <section className="ut-results">

          <ResultsHeader
            count={pagination.total}
            shownCount={listings.length}
            query={query}
            sort={sort}
            onSortChange={(value) =>
              updateParams({
                sort: value === "newest" ? null : value
              })
            }
          />

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {searchTooShort && (
            <div className="alert alert-info">
              Enter at least 2 characters to search.
              A single character is too broad.
            </div>
          )}

          {loading ? (
            <div className="page-state">
              Loading listings...
            </div>
          ) : (
            <>
              {!searchTooShort && (
                <>
                  <ItemsGrid
                    items={listings}
                    categories={categories}
                    onAdd={
                      user?.role === "student"
                        ? addToCart
                        : undefined
                    }
                  />

                  {/* Load More */}
                  {pagination.hasNextPage && (
                    <div className="ut-load-more">
                      <button
                        className="btn btn-primary"
                        type="button"
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                      >
                        {loadingMore
                          ? "Loading more..."
                          : "Load More Listings"}
                      </button>

                      <p>
                        Showing {listings.length} of{" "}
                        {pagination.total} listings
                      </p>
                    </div>
                  )}

                  {!pagination.hasNextPage &&
                    pagination.total > 0 && (
                      <p className="ut-all-loaded">
                        You've reached the end of the listings.
                      </p>
                    )}
                </>
              )}
            </>
          )}

        </section>
      </div>
    </main>
  );
}
