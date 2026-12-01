import ItemCard from "./ItemCard";

export default function ItemsGrid({ items, onAdd }) {
  if (!items.length) {
    return (
      <div className="up-empty-state">
        <h3>No items found</h3>
        <p>Try changing your filters or search.</p>
      </div>
    );
  }

  return (
    <div className="ut-grid">
      {items.map((item) => (
      <ItemCard key={item._id} item={item} onAdd={onAdd} />
      ))}
    </div>
  );
}