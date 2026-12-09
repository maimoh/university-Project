import { useState } from "react";
import { Link, useOutletContext } from "react-router";

export default function CartPage() {
  const { cart, removeFromCart, clearCart } = useOutletContext();
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState(null);
  const totalPrice = cart.reduce((total, item) => total + Number(item.price || 0), 0);

  const handleRemove = async (listingId) => {
    setError("");
    setWorkingId(listingId);
    try {
      await removeFromCart(listingId);
    } catch (err) {
      setError(err.message);
    } finally {
      setWorkingId(null);
    }
  };

  const handleClear = async () => {
    setError("");
    try {
      await clearCart();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="ut-content-page">
      <div className="ut-content-heading">
        <p className="eyebrow">YOUR SELECTION</p>
        <h1>My Shopping Cart</h1>
        <p>Your cart is connected to your UniTrade account.</p>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {cart.length === 0 ? (
        <div className="up-empty-state">
          <h3>Your cart is empty</h3>
          <p>Browse the listings and add an item to your cart.</p>
          <Link className="btn btn-primary" to="/browse">Browse listings</Link>
        </div>
      ) : (
        <div className="ut-cart-layout">
          <section className="ut-cart-items">
            {cart.map((item) => (
              <article className="ut-cart-item" key={item.cartItemId}>
                {item.image ? <img src={item.image} alt={item.title} /> : <div className="ut-cart-placeholder">No image</div>}
                <div className="ut-cart-item-info">
                  {item.id ? <Link to={`/product/${item.id}`}><h3>{item.title}</h3></Link> : <h3>{item.title}</h3>}
                  <p>{item.price.toLocaleString()} EGP</p>
                  <small>{item.isAvailable ? String(item.condition || "").replaceAll("_", " ") : "This listing is no longer available"}</small>
                </div>
                <button className="btn btn-outline-danger" type="button" disabled={workingId === item.id || !item.id} onClick={() => handleRemove(item.id)}>
                  {workingId === item.id ? "Removing..." : "Remove"}
                </button>
              </article>
            ))}
          </section>
          <aside className="ut-cart-summary">
            <h2>Cart Summary</h2>
            <div className="ut-total-row"><span>Items</span><strong>{cart.length}</strong></div>
            <div className="ut-total-row"><span>Total</span><strong>{totalPrice.toLocaleString()} EGP</strong></div>
            <p className="text-muted small">This Backend currently supports cart management only; checkout and payment are not implemented.</p>
            <button className="btn btn-outline-secondary w-100" type="button" onClick={handleClear}>Clear cart</button>
          </aside>
        </div>
      )}
    </main>
  );
}
