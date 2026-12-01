import { useState } from "react";
import CategoryFilter from "./CategoryFilter";
import ConditionFilter from "./ConditionFilter";
import PriceRange from "./PriceRange";

export default function Filters({
  applied,
  categories,
  categoriesLoading,
  priceMax,
  onApply,
  onReset,
}) {
  const [draft, setDraft] = useState(applied); 

  return (
    <aside className="ut-filters">
      <h5>Filters</h5>

      <CategoryFilter
        categories={categories}
        categoriesLoading={categoriesLoading}
        selected={draft.categoryId}
        onChange={(categoryId) => setDraft((d) => ({ ...d, categoryId }))}
      />

      <ConditionFilter
        selected={draft.condition}
        onChange={(condition) => setDraft((d) => ({ ...d, condition }))}
      />

      <PriceRange
        min={draft.min}
        max={draft.max}
        limit={priceMax}
        onChange={({ min, max }) => setDraft((d) => ({ ...d, min, max }))}
      />

      <button className="ut-btn ut-btn-primary w-100 mt-3" onClick={() => onApply(draft)}>
        Apply Filters
      </button>
      <button className="ut-btn ut-btn-outline w-100 mt-2" onClick={onReset}>
        Reset
      </button>
    </aside>
  );
}