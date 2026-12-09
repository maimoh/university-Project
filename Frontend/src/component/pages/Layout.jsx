import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet } from "react-router";
import Navbar from "../Navbar/Navbar";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const getPopulatedListing = (entry) => {
  if (entry?.listing && typeof entry.listing === "object") return entry.listing;
  if (entry?.listingId && typeof entry.listingId === "object") return entry.listingId;
  return null;
};

const normalizeCart = (cartItems = []) => {
  if (!Array.isArray(cartItems)) return [];

  return cartItems.map((entry, index) => {
    const listing = getPopulatedListing(entry);
    const rawListingId = listing?._id ?? entry?.listingId ?? entry?.listing?._id;
    const listingId = rawListingId == null ? null : String(rawListingId);

    return {
      cartItemId: String(entry?._id ?? `cart-${listingId ?? index}`),
      id: listingId,
      listingId,
      title: listing?.title || "Unavailable listing",
      price: Number(listing?.price || 0),
      description: listing?.description || "",
      condition: listing?.condition || "",
      images: Array.isArray(listing?.images) ? listing.images : [],
      image: listing?.images?.[0] || "",
      status: listing?.status || "unavailable",
      isAvailable: listing?.status === "active",
    };
  });
};

export default function Layout() {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [cartError, setCartError] = useState("");
  const refreshSequence = useRef(0);
  const userRole = user?.role;

  const refreshCart = useCallback(async () => {
    const sequence = ++refreshSequence.current;
    if (userRole !== "student") {
      setCart([]);
      setCartError("");
      return [];
    }

    try {
      const result = await api.cart.get();
      const nextCart = normalizeCart(result?.cartItems ?? result?.items ?? []);
      if (sequence === refreshSequence.current) {
        setCart(nextCart);
        setCartError("");
      }
      return nextCart;
    } catch (error) {
      if (sequence === refreshSequence.current) setCartError(error.message);
      return null;
    }
  }, [userRole]);

  useEffect(() => {
    refreshCart();
    return () => { refreshSequence.current += 1; };
  }, [refreshCart]);

  const addToCart = async (listing) => {
    const listingId = listing?._id || listing?.id;
    if (userRole !== "student") throw new Error("Only student accounts can use the cart.");
    if (!listingId) throw new Error("This listing has no valid ID.");

    try {
      await api.cart.add(listingId);
    } catch (error) {
      // A duplicate add can mean the server already has this item; refresh the badge.
      await refreshCart();
      throw error;
    }

    // Update the badge immediately, then reconcile it with the persisted cart.
    setCart((current) => {
      if (current.some((item) => String(item.listingId) === String(listingId))) return current;
      return [...current, {
        cartItemId: `pending-${listingId}`,
        id: String(listingId),
        listingId: String(listingId),
        title: listing?.title || "New listing",
        price: Number(listing?.price || 0),
        description: listing?.description || "",
        condition: listing?.condition || "",
        images: listing?.images || [],
        image: listing?.images?.[0] || "",
        status: listing?.status || "active",
        isAvailable: true,
      }];
    });
    await refreshCart();
  };

  const removeFromCart = async (listingId) => {
    await api.cart.remove(listingId);
    setCart((current) => current.filter((item) => String(item.listingId) !== String(listingId)));
    await refreshCart();
  };

  const clearCart = async () => {
    await api.cart.clear();
    setCart([]);
    await refreshCart();
  };

  return (
    <>
      <Navbar cartCount={cart.length} />
      {cartError && userRole === "student" && (
        <div className="container pt-3"><div className="alert alert-warning mb-0">Cart sync: {cartError}. The badge shows the last confirmed cart state.</div></div>
      )}
      <Outlet context={{ cart, addToCart, removeFromCart, clearCart, refreshCart }} />
    </>
  );
}
