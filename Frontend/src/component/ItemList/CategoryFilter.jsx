export default function CategoryFilter({ categories = [], selected, onChange }) {
  return (
    <div className="ut-category-filter">
      <h6>Category</h6>
      <label className="ut-check">
        <input type="radio" name="listing-category" checked={!selected} onChange={() => onChange("")} />
        All categories
      </label>
      {categories.map((category) => (
        <label key={category._id} className="ut-check">
          <input type="radio" name="listing-category" checked={selected === category._id} onChange={() => onChange(category._id)} />
          {category.name}
        </label>
      ))}
      {!categories.length && <small className="text-muted">No active categories found.</small>}
    </div>
  );
}
