export default function ResultsHeader({ count, query, sort, onSortChange }) {
  return (
    <div className="ut-results-head">
      <h5>
        Showing {count} results{query && <> for “{query}”</>}
      </h5>
      <label>
        Sort by:{" "}
        <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
          <option value="newest">Newest First</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
      </label>
    </div>
  );
}