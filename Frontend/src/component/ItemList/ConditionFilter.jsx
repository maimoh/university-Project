const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like new" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

export default function ConditionFilter({ selected, onChange }) {
  return (
    <div className="mt-3">
      <h6>Condition</h6>
      <select
        className="form-select"
        value={selected}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">All conditions</option>
        {CONDITIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
