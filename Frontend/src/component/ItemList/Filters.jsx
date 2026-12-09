import { useEffect, useState } from "react";
import CategoryFilter from "./CategoryFilter";
import PriceRange from "./PriceRange";

export default function Filters({ categories = [], applied, priceMax, onApply, onReset }) {
  const [draft, setDraft] = useState(applied);
  useEffect(() => setDraft(applied), [applied]);

  return (
    <aside className="ut-filters">
      <h5>Filters</h5>
      <CategoryFilter
        categories={categories}
        selected={draft.categoryId}
        onChange={(categoryId) => setDraft((current) => ({ ...current, categoryId }))}
      />
      <PriceRange
        min={draft.min}
        max={draft.max}
        limit={priceMax}
        onChange={({ min, max }) => setDraft((current) => ({ ...current, min, max }))}
      />
      <button className="ut-btn ut-btn-primary w-100 mt-3" type="button" onClick={() => onApply(draft)}>Apply Filters</button>
      <button className="ut-btn ut-btn-outline w-100 mt-2" type="button" onClick={() => { setDraft(applied); onReset(); }}>Reset</button>
    </aside>
  );
}
