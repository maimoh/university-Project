import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { authApi } from "../../api";

const UNIVERSITY_EMAIL_PATTERN =
  "[^@\\s]+@(std\\.sci\\.cu\\.edu\\.eg|cu\\.edu\\.eg|eng\\.cu\\.edu\\.eg|alexu\\.edu\\.eg|mans\\.edu\\.eg)";

export default function Login() {
   const navigate = useNavigate()
   const location = useLocation();
   const [validated, setValidated] = useState(false);
   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [errorMessage, setErrorMessage] = useState("");
   const [isSubmitting, setIsSubmitting] = useState(false);

   function goToRegister(){
    navigate('/register')
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    setValidated(true);
    setErrorMessage("");

    if (!form.checkValidity()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await authApi.login({ email, password });
      navigate(location.state?.from || '/profile', { replace: true });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error_message ||
          error.response?.data?.message ||
          error.message ||
          "Unable to log in."
      );
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <>
       <div className="container p-3">
      <div className="section p-3 row flex-row-reverse">

        <div className="bg-primary col-md-5 d-flex  justify-content-center align-items-center rounded-end-5">
          <div className="inner">
            <h2 className="text-white">Welcome to login</h2>
            <p className="text-white-50 text-center">
              Don't have account
            </p>
            <button className="btn btn-outline-light w-100" onClick={goToRegister}>
              Sign up
            </button>
          </div>
        </div>

        <div className="col-md-7 bg-white rounded-start-5">

          <form
            className={`row g-3 needs-validation p-5 ${
              validated ? "was-validated" : ""
            }`}
            noValidate
            onSubmit={handleSubmit}
          >

            <h4 className="text-center m-2">
              Login Account
            </h4>
            <div className="col-md-12">
              <label htmlFor="email" className="form-label">
                University Email
              </label>
              <input
                type="email"
                className="form-control"
                id="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                pattern={UNIVERSITY_EMAIL_PATTERN}
                placeholder="name@std.sci.cu.edu.eg"
              />
              <div className="invalid-feedback">
                Use an accepted university email domain.
              </div>
            </div>

            <div className="col-md-12">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                className="form-control"
                id="password"
                name="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
              />
              <div className="invalid-feedback">
                Password must be at least 8 characters.
              </div>
            </div>

            {errorMessage && (
              <div className="col-12" role="alert">
                <div className="alert alert-danger mb-0">{errorMessage}</div>
              </div>
            )}

            <div className="col-12">
              <button
                className="btn btn-primary w-100"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Signing in..." : "Sign In"}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
    </>
  )
}
