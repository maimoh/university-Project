import { useState } from "react";
import { useNavigate } from "react-router";
import { authApi } from "../../api";

const UNIVERSITY_EMAIL_PATTERN =
  "[^@\\s]+@(std\\.sci\\.cu\\.edu\\.eg|cu\\.edu\\.eg|eng\\.cu\\.edu\\.eg|alexu\\.edu\\.eg|mans\\.edu\\.eg)";
const PHONE_PATTERN = /^01[0125]\d{8}$/;
const PHONE_INPUT_PATTERN = "01[0125][0-9]{8}";

export default function Register() {
  const [validated, setValidated] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    university: "",
    email: "",
    password: "",
    phone: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  function goToLogin() {
    navigate("/Login");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    setValidated(true);
    setErrorMessage("");
    setSuccessMessage("");

    const phone = formData.phone;
    if (phone && !PHONE_PATTERN.test(phone)) {
      setErrorMessage("Enter an 11-digit Egyptian mobile number, e.g. 01012345678.");
      return;
    }

    if (!form.checkValidity()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await authApi.signup({
        ...formData,
        phone: phone.trim() || undefined,
      });

      setSuccessMessage(
        `${response.data.message} You can now log in to your account.`
      );
      setFormData({
        firstName: "",
        lastName: "",
        university: "",
        email: "",
        password: "",
        phone: "",
      });
      setValidated(false);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error_message ||
          error.response?.data?.message ||
          error.message ||
          "Unable to create your account."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container p-3">
      <div className="section p-3 row">
        <div className="bg-primary col-md-5 d-flex justify-content-center align-items-center rounded-start-5">
          <div className="inner">
            <h2 className="text-white">Get Started</h2>
            <p className="text-white-50">Already have account?</p>
            <button className="btn btn-outline-light w-100" onClick={goToLogin}>
              Log in
            </button>
          </div>
        </div>

        <div className="col-md-7 bg-white rounded-end-5">
          <form
            className={`row g-3 needs-validation p-5 ${
              validated ? "was-validated" : ""
            }`}
            noValidate
            onSubmit={handleSubmit}
          >
            <h4 className="text-center m-2">Register Account</h4>

            <div className="col-md-6">
              <label htmlFor="firstName" className="form-label">
                First name
              </label>
              <input
                type="text"
                className="form-control"
                id="firstName"
                name="firstName"
                autoComplete="given-name"
                value={formData.firstName}
                onChange={handleChange}
                minLength={2}
                maxLength={25}
                required
              />
              <div className="valid-feedback">Looks good!</div>
            </div>

            <div className="col-md-6">
              <label htmlFor="lastName" className="form-label">
                Last name
              </label>
              <input
                type="text"
                className="form-control"
                id="lastName"
                name="lastName"
                autoComplete="family-name"
                value={formData.lastName}
                onChange={handleChange}
                minLength={2}
                maxLength={25}
                required
              />
              <div className="valid-feedback">Looks good!</div>
            </div>

            <div className="col-md-12">
              <label htmlFor="university" className="form-label">
                University
              </label>
              <input
                type="text"
                className="form-control"
                id="university"
                name="university"
                autoComplete="organization"
                value={formData.university}
                onChange={handleChange}
                required
              />
              <div className="invalid-feedback">
                Please enter your university.
              </div>
            </div>

            <div className="col-md-12">
              <label htmlFor="email" className="form-label">
                University Email
              </label>
              <input
                type="email"
                className="form-control"
                id="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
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
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
              />
              <div className="invalid-feedback">
                Password must be at least 8 characters.
              </div>
            </div>

            <div className="col-md-12">
              <label htmlFor="phone" className="form-label">
                Phone Number (optional)
              </label>
              <input
                type="tel"
                className="form-control"
                id="phone"
                name="phone"
                autoComplete="tel"
                inputMode="numeric"
                pattern={PHONE_INPUT_PATTERN}
                minLength={11}
                maxLength={11}
                title="Enter an 11-digit Egyptian mobile number, e.g. 01012345678."
                value={formData.phone}
                onChange={handleChange}
              />
              <div className="invalid-feedback">
                Enter 11 digits in the Egyptian mobile format, e.g. 01012345678.
              </div>
            </div>

            {errorMessage && (
              <div className="col-12" role="alert">
                <div className="alert alert-danger mb-0">{errorMessage}</div>
              </div>
            )}

            {successMessage && (
              <div className="col-12" role="status">
                <div className="alert alert-success mb-0">{successMessage}</div>
              </div>
            )}

            <div className="col-12">
              <button
                className="btn btn-primary w-100"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating account..." : "Sign up"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
