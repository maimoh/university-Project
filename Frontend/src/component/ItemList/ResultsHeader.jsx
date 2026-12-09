
export default function ResultsHeader({
  count = 0,
  shownCount = 0,
  query,
  sort,
  onSortChange
}) {
  return (
    <div className="ut-results-head">
      <h5>
        Showing {shownCount} of {count} results
        {query && <> for “{query}”</>}
      </h5>

      <label>
        Sort by:{" "}
        <select
          value={sort}
          onChange={(event) =>
            onSortChange(event.target.value)
          }
        >
          <option value="newest">
            Newest First
          </option>

          <option value="low">
            Price: Low to High
          </option>

          <option value="high">
            Price: High to Low
          </option>
        </select>
      </label>
    </div>
  );
}
