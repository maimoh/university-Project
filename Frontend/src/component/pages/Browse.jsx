import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams, useOutletContext } from "react-router";
import { categoriesApi, listingsApi } from "../../api";
import Filters from "../ItemList/Filters";
import ResultsHeader from "../ItemList/ResultsHeader";
import ItemsGrid from "../ItemList/ItemsGrid";

const PRICE_MAX = 10000;

const getErrorMessage = (error) =>
  error.response?.data?.error_message ||
  error.response?.data?.message ||
  error.message ||
  "Unable to load listings.";

export default function Browse() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const { addToCart, cartError, clearCartError } = useOutletContext();
  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [categoriesError, setCategoriesError] = useState("");
  const [listingsError, setListingsError] = useState("");
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [listingsLoading, setListingsLoading] = useState(true);

  const query = params.get("q") ?? "";
  const categoryId = params.get("categoryId") ?? "";
  const condition = params.get("condition") ?? "";
  const minParam = params.get("minPrice");
  const maxParam = params.get("maxPrice");
  const sort = params.get("sort") ?? "newest";
  const min = minParam ? Number(minParam) : 0;
  const max = maxParam ? Number(maxParam) : PRICE_MAX;

  useEffect(() => {
    let isMounted = true;

    categoriesApi.getAll()
      .then((response) => {
        if (isMounted) {
          setCategories(response.data.data.categories);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setCategoriesError(getErrorMessage(error));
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
    let isMounted = true;
    const filters = {
      categoryId: categoryId || undefined,
      condition: condition || undefined,
      search: query || undefined,
      minPrice: minParam ? min : undefined,
      maxPrice: maxParam ? max : undefined,
    };

    listingsApi.getAll(filters)
      .then((response) => {
        if (isMounted) {
          setListings(response.data.data.listings);
          setListingsError("");
        }
      })
      .catch((error) => {
        if (isMounted) {
          setListingsError(getErrorMessage(error));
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
  }, [categoryId, condition, max, maxParam, min, minParam, query]);

  const updateParams = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setParams(next);
  };

  const results = useMemo(() => {
    const list = [...listings];

    if (sort === "low") return list.sort((a, b) => a.price - b.price);
    if (sort === "high") return list.sort((a, b) => b.price - a.price);
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [listings, sort]);

  return (
    <main className="ut-items">
      {location.state?.successMessage && (
        <div className="alert alert-success" role="status">
          {location.state.successMessage}
        </div>
      )}
      {cartError && (
        <div className="alert alert-danger" role="alert">
          {cartError}
          <button type="button" className="btn-close ms-2" onClick={clearCartError} aria-label="Close" />
        </div>
      )}
      {categoriesError && (
        <div className="alert alert-danger" role="alert">{categoriesError}</div>
      )}
      <Filters
        key={params.toString()}
        categories={categories}
        categoriesLoading={categoriesLoading}
        applied={{ categoryId, condition, min, max }}
        priceMax={PRICE_MAX}
        onApply={(filters) =>
          updateParams({
            categoryId: filters.categoryId || null,
            condition: filters.condition || null,
            minPrice: filters.min > 0 ? filters.min : null,
            maxPrice: filters.max < PRICE_MAX ? filters.max : null,
          })
        }
        onReset={() =>
          updateParams({
            categoryId: null,
            condition: null,
            minPrice: null,
            maxPrice: null,
          })
        }
      />

      <section className="ut-results">
        <ResultsHeader
          count={results.length}
          query={query}
          sort={sort}
          onSortChange={(s) => updateParams({ sort: s === "newest" ? null : s })}
        />
        {listingsError ? (
          <div className="alert alert-danger" role="alert">{listingsError}</div>
        ) : listingsLoading ? (
          <p role="status">Loading listings...</p>
        ) : (
          <ItemsGrid items={results} onAdd={addToCart} />
        )}
      </section>
    </main>
  );
}