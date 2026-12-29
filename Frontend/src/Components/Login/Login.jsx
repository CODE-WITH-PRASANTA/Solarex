import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaUser,
  FaLock,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
  FaArrowRight,
  FaShieldAlt,
  FaBolt,
  FaSolarPanel,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";
import SolarexLogo from "../../assets/Solarex.png";
import "./Login.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);
const isMobile = (v) => /^(\+91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ""));

const HIGHLIGHTS = [
  { icon: <FaSolarPanel />, title: "Solar & EV Solutions", text: "Systems, batteries & chargers in one place" },
  { icon: <FaBolt />, title: "Smart Savings", text: "Subsidy guidance & instant quotes" },
  { icon: <FaShieldAlt />, title: "Trusted & Secure", text: "Safe access to your Solarex account" },
];

export default function Login({ initialMode = "login" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState(
    location.pathname === "/signup" ? "signup" : initialMode
  );

  const [loginData, setLoginData] = useState({
    user: "",
    password: "",
    remember: true,
  });

  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'error'|'success', text }

  useEffect(() => {
    setMode(location.pathname === "/signup" ? "signup" : initialMode);
    setErrors({});
    setFeedback(null);
  }, [location.pathname, initialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setFeedback(null);
    navigate(nextMode === "signup" ? "/signup" : "/login", { replace: true });
  };

  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLoginData((d) => ({ ...d, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setFeedback(null);
  };

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    setSignupData((d) => ({ ...d, [name]: value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setFeedback(null);
  };

  const submitLogin = async (e) => {
    e.preventDefault();
    const user = loginData.user.trim();
    const next = {};
    if (!isEmail(user) && !isMobile(user)) {
      next.user = "Enter a valid email address or 10-digit mobile number.";
    }
    if (!loginData.password) {
      next.password = "Please enter your password.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`${API_BASE}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ user, password: loginData.password }),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Invalid email/mobile or password.");
      }

      if (result.data) localStorage.setItem("solarex_user", JSON.stringify(result.data));
      window.dispatchEvent(new Event("solarex-user-updated"));

      setFeedback({ type: "success", text: `Welcome back, ${result.data?.name || "User"}!` });
      setTimeout(() => navigate("/"), 700);
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Login failed. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const submitSignup = async (e) => {
    e.preventDefault();
    const name = signupData.name.trim();
    const email = signupData.email.trim().toLowerCase();
    const phone = signupData.phone.replace(/[\s-]/g, "");
    const city = signupData.city.trim();
    const password = signupData.password;
    const confirmPassword = signupData.confirmPassword;

    const next = {};
    if (name.length < 2) next.name = "Enter your full name.";
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!isMobile(phone)) next.phone = "Enter a valid 10-digit mobile number.";
    if (password.length < 6) next.password = "Password must be at least 6 characters.";
    if (password !== confirmPassword) next.confirmPassword = "Passwords do not match.";

    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`${API_BASE}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, phone, city, password }),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Could not create account.");
      }

      if (result.data) localStorage.setItem("solarex_user", JSON.stringify(result.data));
      window.dispatchEvent(new Event("solarex-user-updated"));

      setFeedback({
        type: "success",
        text: "Account created successfully! Redirecting…",
      });
      setSignupData({
        name: "",
        email: "",
        phone: "",
        city: "",
        password: "",
        confirmPassword: "",
      });
      setTimeout(() => navigate("/"), 900);
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Registration failed. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const isSignup = mode === "signup";

  return (
    <main className="slx-auth">
      <div className="slx-auth__orb slx-auth__orb--1" aria-hidden="true" />
      <div className="slx-auth__orb slx-auth__orb--2" aria-hidden="true" />

      <div className="slx-auth__shell">
        {/* Left: Luminous Light Editorial Brand Showcase */}
        <section className="slx-auth__brand" aria-label="Solarex benefits">
          <div className="slx-auth__brand-top">
            <Link to="/" className="slx-auth__back">
              <FaArrowLeft /> Home
            </Link>
            <img src={SolarexLogo} alt="Solarex" className="slx-auth__logo" />
          </div>

          <div className="slx-auth__copy">
            <h2>
              Power your day with <span>pure sunlight.</span>
            </h2>
            <p>
              Clean energy systems, saved wishlists, and quotes in one place.
            </p>
          </div>

          <ul className="slx-auth__features">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title}>
                <div className="slx-auth__feat-icon">{item.icon}</div>
                <div className="slx-auth__feat-text">
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="slx-auth__sun-ring" aria-hidden="true" />
        </section>

        {/* Right: Clean Form Panel with Tab Switcher */}
        <section className="slx-auth__panel">
          <div className="slx-auth__inner">
            {/* Tab Switcher */}
            <div className="slx-auth__tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={!isSignup}
                className={`slx-auth__tab ${!isSignup ? "is-active" : ""}`}
                onClick={() => switchMode("login")}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isSignup}
                className={`slx-auth__tab ${isSignup ? "is-active" : ""}`}
                onClick={() => switchMode("signup")}
              >
                Create Account
              </button>
            </div>

            {feedback && (
              <div className={`slx-auth__alert slx-auth__alert--${feedback.type}`} role="status">
                {feedback.type === "success" ? <FaCheckCircle /> : <FaExclamationCircle />}
                <span>{feedback.text}</span>
              </div>
            )}

            {!isSignup ? (
              <form className="slx-auth__form" onSubmit={submitLogin} noValidate>
                <div className="slx-auth__group">
                  <label htmlFor="login-user">Email or mobile number</label>
                  <div className={`slx-auth__box${errors.user ? " has-error" : ""}`}>
                    <FaUser className="slx-auth__icon" />
                    <input
                      id="login-user"
                      name="user"
                      type="text"
                      autoComplete="username"
                      placeholder="you@example.com or 98765 43210"
                      value={loginData.user}
                      onChange={handleLoginChange}
                    />
                  </div>
                  {errors.user && (
                    <small className="slx-auth__err">
                      <FaExclamationCircle /> {errors.user}
                    </small>
                  )}
                </div>

                <div className="slx-auth__group">
                  <label htmlFor="login-password">Password</label>
                  <div className={`slx-auth__box${errors.password ? " has-error" : ""}`}>
                    <FaLock className="slx-auth__icon" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPass ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={loginData.password}
                      onChange={handleLoginChange}
                    />
                    <button
                      type="button"
                      className="slx-auth__eye"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? "Hide password" : "Show password"}
                    >
                      {showPass ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {errors.password && (
                    <small className="slx-auth__err">
                      <FaExclamationCircle /> {errors.password}
                    </small>
                  )}
                </div>

                <div className="slx-auth__meta">
                  <label className="slx-auth__check">
                    <input
                      type="checkbox"
                      name="remember"
                      checked={loginData.remember}
                      onChange={handleLoginChange}
                    />
                    <span>Remember me</span>
                  </label>
                  <Link to="/contact" className="slx-auth__link">
                    Need help?
                  </Link>
                </div>

                <button type="submit" className="slx-auth__submit" disabled={busy}>
                  {busy ? (
                    <>
                      <span className="slx-auth__spin" /> Signing in…
                    </>
                  ) : (
                    <>
                      Sign In <FaArrowRight />
                    </>
                  )}
                </button>

                <p className="slx-auth__switch">
                  New to Solarex?{" "}
                  <button type="button" onClick={() => switchMode("signup")}>
                    Create an account
                  </button>
                </p>
              </form>
            ) : (
              <form className="slx-auth__form" onSubmit={submitSignup} noValidate>
                <div className="slx-auth__group">
                  <label htmlFor="su-name">Full Name</label>
                  <div className={`slx-auth__box${errors.name ? " has-error" : ""}`}>
                    <FaUser className="slx-auth__icon" />
                    <input
                      id="su-name"
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={signupData.name}
                      onChange={handleSignupChange}
                    />
                  </div>
                  {errors.name && (
                    <small className="slx-auth__err">
                      <FaExclamationCircle /> {errors.name}
                    </small>
                  )}
                </div>

                <div className="slx-auth__row-2">
                  <div className="slx-auth__group">
                    <label htmlFor="su-email">Email Address</label>
                    <div className={`slx-auth__box${errors.email ? " has-error" : ""}`}>
                      <FaEnvelope className="slx-auth__icon" />
                      <input
                        id="su-email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        value={signupData.email}
                        onChange={handleSignupChange}
                      />
                    </div>
                    {errors.email && (
                      <small className="slx-auth__err">
                        <FaExclamationCircle /> {errors.email}
                      </small>
                    )}
                  </div>

                  <div className="slx-auth__group">
                    <label htmlFor="su-phone">Mobile Number</label>
                    <div className={`slx-auth__box${errors.phone ? " has-error" : ""}`}>
                      <FaPhoneAlt className="slx-auth__icon" />
                      <input
                        id="su-phone"
                        name="phone"
                        type="tel"
                        placeholder="10-digit number"
                        value={signupData.phone}
                        onChange={handleSignupChange}
                      />
                    </div>
                    {errors.phone && (
                      <small className="slx-auth__err">
                        <FaExclamationCircle /> {errors.phone}
                      </small>
                    )}
                  </div>
                </div>

                <div className="slx-auth__group">
                  <label htmlFor="su-city">City / Location <span className="slx-auth__opt">(optional)</span></label>
                  <div className="slx-auth__box">
                    <FaMapMarkerAlt className="slx-auth__icon" />
                    <input
                      id="su-city"
                      name="city"
                      type="text"
                      placeholder="e.g. Bhubaneswar, Odisha"
                      value={signupData.city}
                      onChange={handleSignupChange}
                    />
                  </div>
                </div>

                <div className="slx-auth__row-2">
                  <div className="slx-auth__group">
                    <label htmlFor="su-password">Password</label>
                    <div className={`slx-auth__box${errors.password ? " has-error" : ""}`}>
                      <FaLock className="slx-auth__icon" />
                      <input
                        id="su-password"
                        name="password"
                        type={showPass ? "text" : "password"}
                        placeholder="Min 6 characters"
                        value={signupData.password}
                        onChange={handleSignupChange}
                      />
                      <button
                        type="button"
                        className="slx-auth__eye"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? "Hide password" : "Show password"}
                      >
                        {showPass ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                    {errors.password && (
                      <small className="slx-auth__err">
                        <FaExclamationCircle /> {errors.password}
                      </small>
                    )}
                  </div>

                  <div className="slx-auth__group">
                    <label htmlFor="su-confirm">Confirm Password</label>
                    <div className={`slx-auth__box${errors.confirmPassword ? " has-error" : ""}`}>
                      <FaLock className="slx-auth__icon" />
                      <input
                        id="su-confirm"
                        name="confirmPassword"
                        type={showConfirm ? "text" : "password"}
                        placeholder="Repeat password"
                        value={signupData.confirmPassword}
                        onChange={handleSignupChange}
                      />
                      <button
                        type="button"
                        className="slx-auth__eye"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label={showConfirm ? "Hide password" : "Show password"}
                      >
                        {showConfirm ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <small className="slx-auth__err">
                        <FaExclamationCircle /> {errors.confirmPassword}
                      </small>
                    )}
                  </div>
                </div>

                <button type="submit" className="slx-auth__submit" disabled={busy}>
                  {busy ? (
                    <>
                      <span className="slx-auth__spin" /> Creating account…
                    </>
                  ) : (
                    <>
                      Create Account <FaArrowRight />
                    </>
                  )}
                </button>

                <p className="slx-auth__switch">
                  Already have an account?{" "}
                  <button type="button" onClick={() => switchMode("login")}>
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
