import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import { cartApi } from "../../api";

const getErrorMessage = (error) =>
  error.response?.data?.error_message ||
  error.response?.data?.message ||
  error.message ||
  "Unable to load your cart.";

function CartPage() {
  const { setCartCount } = useOutletContext();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isClearing, setIsClearing] = useState(false);

  const loadCart = useCallback(async () => {
    try {
      const response = await cartApi.getCart();
      const items = response.data.data.cartItems;
      setCartItems(items);
      setCartCount(items.length);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [setCartCount]);

  useEffect(() => {
    let isMounted = true;

    cartApi.getCart()
      .then((response) => {
        if (isMounted) {
          const items = response.data.data.cartItems;
          setCartItems(items);
          setCartCount(items.length);
          setErrorMessage("");
        }
      })
      .catch((error) => {
        if (isMounted) {
          setErrorMessage(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [setCartCount]);

  async function removeItem(listingId) {
    setErrorMessage("");

    try {
      await cartApi.removeItem(listingId);
      await loadCart();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  async function clearCart() {
    setIsClearing(true);
    setErrorMessage("");

    try {
      await cartApi.clearCart();
      setCartItems([]);
      setCartCount(0);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsClearing(false);
    }
  }

  const totalPrice = cartItems.reduce(
    (total, item) => total + Number(item.listing?.price || 0),
    0
  );

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1>My Shopping Cart</h1>
        <p className="cart-subtitle">Review your selected listings.</p>

        {errorMessage && (
          <div className="alert alert-danger" role="alert">
            {errorMessage}
          </div>
        )}

        {loading ? (
          <p role="status">Loading cart...</p>
        ) : cartItems.length === 0 ? (
          <div className="empty-cart">
            <h2>Your cart is empty!</h2>
            <p>Add some listings from Browse.</p>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => {
                const listingId = item.listingId?._id || item.listingId;
                const listing = item.listing;

                return (
                  <div className="cart-item" key={item._id}>
                    <div className="cart-item-info">
                      {listing?.images?.[0] && (
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          className="cart-item-image"
                        />
                      )}
                      <h3>{listing?.title || "Listing unavailable"}</h3>
                      <p>{listing?.price ?? "—"} EGP</p>
                    </div>

                    <button
                      className="remove-button"
                      onClick={() => removeItem(listingId)}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="cart-summary">
              <h2>Cart Summary</h2>
              <div className="total-row">
                <span>Total:</span>
                <strong>{totalPrice} EGP</strong>
              </div>
              <button
                className="remove-button"
                onClick={clearCart}
                disabled={isClearing}
              >
                {isClearing ? "Clearing..." : "Clear Cart"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CartPage;
