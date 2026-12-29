import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sun,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import "./Login.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const LOGIN_API = `${API_BASE}/api/auth/login`;

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("sxa_token");
    if (token) {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await fetch(LOGIN_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const result = await res.json();

      if (!res.ok || !result.token) {
        throw new Error(result.message || "Invalid email or password");
      }

      localStorage.setItem("sxa_token", result.token);
      if (result.user) {
        localStorage.setItem("sxa_admin_user", JSON.stringify(result.user));
      }

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to connect to authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="sxa-login-page">
      <div className="sxa-login-bg-glow sxa-login-bg-glow--1" />
      <div className="sxa-login-bg-glow sxa-login-bg-glow--2" />

      <div className="sxa-login-shell">
        {/* Left Brand Panel */}
        <section className="sxa-login-brand-panel">
          <div className="sxa-login-brand-mark">
            <span className="sxa-login-sun">
              <Sun size={26} />
            </span>
            <div>
              <strong>Solarex</strong>
              <small>Golden Sparx Admin</small>
            </div>
          </div>

          <h1>
            Powering Clean Energy
            <span> Operations.</span>
          </h1>
          <p>
            Manage solar packages, team directory, blog articles, project
            galleries, and admin profile securely from one unified console.
          </p>

          <div className="sxa-login-trust">
            <ShieldCheck size={18} />
            <span>Protected by JWT Bearer Authentication</span>
          </div>
        </section>

        {/* Right Form Panel */}
        <section className="sxa-login-form-panel">
          <div className="sxa-login-form-head">
            <span className="sxa-login-eyebrow">ADMIN ACCESS</span>
            <h2>Welcome Back</h2>
            <p>Sign in with your administrator credentials to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="sxa-login-form">
            <div className="sxa-login-field">
              <label htmlFor="sxa-email">Email Address</label>
              <div className="sxa-login-input">
                <Mail size={17} />
                <input
                  id="sxa-email"
                  type="email"
                  placeholder="admin@solarex.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  required
                />
              </div>
            </div>

            <div className="sxa-login-field">
              <label htmlFor="sxa-password">Password</label>
              <div className="sxa-login-input">
                <Lock size={17} />
                <input
                  id="sxa-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  required
                />
                <button
                  type="button"
                  className="sxa-login-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="sxa-login-error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="sxa-login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="sxa-login-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p className="sxa-login-foot">
            Credentials are verified securely against server environment config.
          </p>
        </section>
      </div>
    </main>
  );
};

export default Login;
