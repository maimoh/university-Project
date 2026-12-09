import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate(location.state?.from?.pathname || "/home", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page container py-4">
      <div className="auth-card row g-0">
        <section className="auth-aside col-md-5">
          <div>
            <h1>Welcome back</h1>
            <p>Sign in with your university account to continue to UniTrade.</p>
            <p className="mb-2">Don't have an account?</p>
            <Link className="btn btn-outline-light w-100" to="/register">Create account</Link>
          </div>
        </section>
        <section className="auth-form-wrap col-md-7">
          <form className="auth-form" onSubmit={handleSubmit}>
            <h2>Login Account</h2>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <label className="form-label" htmlFor="email">University Email</label>
            <input className="form-control mb-3" id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} placeholder="name@university.edu.eg" />
            <label className="form-label" htmlFor="password">Password</label>
            <input className="form-control mb-4" id="password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={handleChange} />
            <button className="btn btn-primary w-100" type="submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
