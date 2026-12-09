import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

const initialForm = {
  firstName: "",
  lastName: "",
  university: "",
  email: "",
  phone: "",
  password: "",
};

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState(initialForm);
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
      await register({
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        university: form.university.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || undefined,
      });
      navigate("/home", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page container py-4">
      <div className="auth-card row g-0">
        <section className="auth-aside col-md-5">
          <div>
            <h1>Get Started</h1>
            <p>Create your UniTrade account using an accepted university email.</p>
            <p className="mb-2">Already have an account?</p>
            <Link className="btn btn-outline-light w-100" to="/login">Log in</Link>
          </div>
        </section>
        <section className="auth-form-wrap col-md-7">
          <form className="auth-form" onSubmit={handleSubmit}>
            <h2>Register Account</h2>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <div className="row g-3">
              <div className="col-sm-6">
                <label className="form-label" htmlFor="firstName">First name</label>
                <input className="form-control" id="firstName" name="firstName" minLength={2} maxLength={25} required value={form.firstName} onChange={handleChange} />
              </div>
              <div className="col-sm-6">
                <label className="form-label" htmlFor="lastName">Last name</label>
                <input className="form-control" id="lastName" name="lastName" minLength={2} maxLength={25} required value={form.lastName} onChange={handleChange} />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="university">University</label>
                <input className="form-control" id="university" name="university" required value={form.university} onChange={handleChange} />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="email">University Email</label>
                <input className="form-control" id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} placeholder="name@std.sci.cu.edu.eg" />
                <small className="form-text">The Backend checks the email domain against its university allowlist.</small>
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="phone">Mobile phone (optional)</label>
                <input className="form-control" id="phone" name="phone" type="tel" pattern="01[0125][0-9]{8}" value={form.phone} onChange={handleChange} placeholder="01012345678" />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="password">Password</label>
                <input className="form-control" id="password" name="password" type="password" minLength={8} autoComplete="new-password" required value={form.password} onChange={handleChange} />
              </div>
              <div className="col-12">
                <button className="btn btn-primary w-100" type="submit" disabled={submitting}>
                  {submitting ? "Creating account..." : "Sign up"}
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
