import ItemCard from "./ItemCard";

export default function ItemsGrid({ items = [], categories = [], onAdd }) {
  if (!items.length) {
    return (
      <div className="up-empty-state">
        <h3>No listings found</h3>
        <p>Try changing your search or filters, or check back later.</p>
      </div>
    );
  }

  return (
    <div className="ut-grid">
      {items.map((item) => {
        const category = categories.find((entry) => entry._id === item.categoryId);
        return <ItemCard key={item._id} item={item} categoryName={category?.name} onAdd={onAdd} />;
      })}
    </div>
  );
}
