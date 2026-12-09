import { Link } from "react-router";

export default function NotFound() {
  return (
    <main className="ut-content-page text-center">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>The page you're looking for does not exist.</p>
      <Link className="btn btn-primary" to="/">Go to UniTrade</Link>
    </main>
  );
}
