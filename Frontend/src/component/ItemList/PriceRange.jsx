export default function PriceRange({ min, max, limit, onChange }) {
  return (
    <>
      <h6>Price Range (EGP)</h6>
      <div className="ut-range-label">{min} – {max}</div>
      <input
        type="range" min="0" max={limit} step="10" value={min}
        onChange={(e) => onChange({ min: Math.min(+e.target.value, max), max })}
      />
      <input
        type="range" min="0" max={limit} step="10" value={max}
        onChange={(e) => onChange({ min, max: Math.max(+e.target.value, min) })}
      />
    </>
  );
}