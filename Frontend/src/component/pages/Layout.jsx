import { useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import {
  ACCESS_TOKEN_CLEARED_EVENT,
  cartApi,
  clearTokens,
  getAccessToken,
  usersApi,
} from "../../api";
import Navbar from "../Navbar/Navbar";

const getErrorMessage = (error) =>
  error.response?.data?.error_message ||
  error.response?.data?.message ||
  error.message ||
  "Unable to update the cart.";

const getProfileUser = (response) => {
  const user =
    response?.data?.user ||
    response?.data?.data?.user ||
    response?.data;

  return user && typeof user === "object" && !Array.isArray(user)
    ? user
    : null;
};

export default function Layout() {
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [cartError, setCartError] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [userLoading, setUserLoading] = useState(
    Boolean(getAccessToken())
  );
  const [userError, setUserError] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(getAccessToken())
  );

  const refreshCartCount = useCallback(async () => {
    const response = await cartApi.getCart();
    const cartItems = response.data.data.cartItems;
    setCartCount(cartItems.length);
    return cartItems;
  }, []);

  useEffect(() => {
    const handleAccessTokenCleared = () => {
      setCurrentUser(null);
      setUserLoading(false);
      setUserError("");
      setCartCount(0);
      setCartError("");
      setIsAuthenticated(false);
    };

    window.addEventListener(
      ACCESS_TOKEN_CLEARED_EVENT,
      handleAccessTokenCleared
    );

    return () =>
      window.removeEventListener(
        ACCESS_TOKEN_CLEARED_EVENT,
        handleAccessTokenCleared
      );
  }, []);

  useEffect(() => {
    if (!getAccessToken()) return;

    usersApi.getProfile()
      .then((response) => {
        const user = getProfileUser(response);
        if (!user) {
          throw new Error("Profile response did not contain user data.");
        }

        setCurrentUser(user);
        setIsAuthenticated(true);
      })
      .catch((error) => {
        setUserError(getErrorMessage(error));
      })
      .finally(() => {
        setUserLoading(false);
      });

    cartApi.getCart()
      .then((response) => {
        setCartCount(response.data.data.cartItems.length);
      })
      .catch((error) => {
        setCartError(getErrorMessage(error));
      });
  }, []);

  const logout = () => {
    clearTokens();
    setCurrentUser(null);
    setUserLoading(false);
    setCartCount(0);
    setCartError("");
    setUserError("");
    setIsAuthenticated(false);
    navigate("/login", { replace: true });
  };

  const addToCart = async (listingId) => {
    setCartError("");

    try {
      await cartApi.addItem(listingId);
      await refreshCartCount();
    } catch (error) {
      setCartError(getErrorMessage(error));
    }
  };

  const clearCartError = () => setCartError("");

  return (
    <>
      <Navbar
        cartCount={cartCount}
        isAuthenticated={isAuthenticated}
        currentUser={currentUser}
        onLogout={logout}
      />
      {(userError || cartError) && (
        <div className="alert alert-danger m-3" role="alert">
          {userError || cartError}
          <button
            type="button"
            className="btn-close ms-2"
            aria-label="Close"
            onClick={() => {
              setUserError("");
              clearCartError();
            }}
          />
        </div>
      )}
      <Outlet
        context={{
          addToCart,
          clearCartError,
          refreshCartCount,
          setCartCount,
          currentUser,
          userLoading,
          logout,
          isAuthenticated,
        }}
      />
    </>
  );
}
