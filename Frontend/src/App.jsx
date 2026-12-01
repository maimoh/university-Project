import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useOutletContext,
  useLocation,
} from "react-router";
import "./App.css";
import { getAccessToken } from "./api";
import Layout from "./component/pages/Layout";
import Home from "./component/pages/Home";
import Browse from "./component/pages/Browse";
import Register from "./component/pages/Register";
import Profile from "./component/pages/profile";
import Login from "./component/pages/Login";
import NotFound from "./component/pages/NotFound";
import CartPage from "./component/pages/CartPage";
import CreateItemPage from "./component/pages/CreateItemPage";
import SingleItem from "./component/Products/SingleItem";
const ReviewsPage = lazy(
  () => import("./component/pages/ReviewsPage")
);

const CategoriesAdmin = lazy(
  () => import("./component/pages/CategoriesAdmin")
);

function ProtectedRoute() {
  const location = useLocation();
  const outletContext = useOutletContext();

  return getAccessToken()
    ? <Outlet context={outletContext} />
    : <Navigate to="/login" replace state={{ from: location }} />;
}

function ModeratorRoute() {
  const outletContext = useOutletContext();
  const { currentUser, userLoading } = outletContext;

  if (userLoading) {
    return <p className="container mt-5" role="status">Checking moderator access...</p>;
  }

  if (currentUser?.role !== "moderator") {
    return (
      <Navigate
        to="/home"
        replace
        state={{
          accessDeniedMessage: currentUser
            ? "Category management is available to moderators only."
            : "Your role could not be verified. Please sign in again.",
        }}
      />
    );
  }

  return <Outlet context={outletContext} />;
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "home", element: <Home /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "browse", element: <Browse /> },
          { path: "profile", element: <Profile /> },
          { path: "cart", element: <CartPage /> },
          { path: "listings/:listingId", element: <SingleItem /> },
          {
            path: "reviews/:listingId",
            element: (
              <Suspense fallback={<p className="container mt-5">Loading reviews...</p>}>
                <ReviewsPage />
              </Suspense>
            ),
          },
          { path: "create-item", element: <CreateItemPage /> },
          {
            element: <ModeratorRoute />,
            children: [
              {
                path: "categories/manage",
                element: (
                  <Suspense fallback={<p className="container mt-5">Loading category management...</p>}>
                    <CategoriesAdmin />
                  </Suspense>
                ),
              },
            ],
          },
        ],
      },
    ],
  },
  { path: "register", element: <Register /> },
  { path: "login", element: <Login /> },
  { path: "*", element: <NotFound /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}