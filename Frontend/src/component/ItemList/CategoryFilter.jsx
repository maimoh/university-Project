export default function CategoryFilter({
  categories,
  categoriesLoading,
  selected,
  onChange,
}) {
  return (
    <div>
      <h6>Category</h6>
      <select
        className="form-select"
        value={selected}
        onChange={(event) => onChange(event.target.value)}
        disabled={categoriesLoading}
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category._id} value={category._id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  );
}