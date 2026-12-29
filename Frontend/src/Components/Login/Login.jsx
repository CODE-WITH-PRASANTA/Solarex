import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaLock, FaEye, FaEyeSlash, FaArrowLeft } from "react-icons/fa";
import "./Login.css";

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);
const isMobile = (v) => /^(\+91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ""));

export default function Login({ onLogin }) {
  const [data, setData] = useState({ user: "", password: "", remember: false });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setData((d) => ({ ...d, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setMessage("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const user = data.user.trim();
    const next = {};
    if (!isEmail(user) && !isMobile(user)) next.user = "Enter a valid email or 10 digit mobile number.";
    if (!data.password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    if (!onLogin) {
      setMessage("Login is not connected yet.");
      return;
    }

    setBusy(true);
    try {
      await onLogin({ ...data, user });
      navigate("/");
    } catch {
      setMessage("Login failed. Check your details and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="Login">
      <div className="Login__card">
        <section className="Login__side">
          <Link to="/" className="Login__home">
            <FaArrowLeft /> Back to home
          </Link>
          <div>
            <h2>Power your day with the sun.</h2>
            <p>Solar, EV charging and batteries in one place.</p>
          </div>
          <div className="Login__sun" aria-hidden="true" />
        </section>

        <form className="Login__form" onSubmit={submit} noValidate>
          <h1>Welcome back</h1>
          <p className="Login__sub">Log in to your Solarex account.</p>

          <label htmlFor="login-user">Email or mobile number</label>
          <div className={`Login__field${errors.user ? " has-error" : ""}`}>
            <FaUser />
            <input id="login-user" name="user" type="text" autoComplete="username"
              value={data.user} onChange={change} aria-invalid={!!errors.user} />
          </div>
          {errors.user && <small role="alert">{errors.user}</small>}

          <label htmlFor="login-password">Password</label>
          <div className={`Login__field${errors.password ? " has-error" : ""}`}>
            <FaLock />
            <input id="login-password" name="password" type={show ? "text" : "password"}
              autoComplete="current-password" value={data.password} onChange={change}
              aria-invalid={!!errors.password} />
            <button type="button" onClick={() => setShow(!show)}
              aria-label={show ? "Hide password" : "Show password"}>
              {show ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {errors.password && <small role="alert">{errors.password}</small>}

          <div className="Login__row">
            <label className="Login__check">
              <input type="checkbox" name="remember" checked={data.remember} onChange={change} />
              Remember me
            </label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <button type="submit" className="Login__submit" disabled={busy}>
            {busy ? "Logging in…" : "Log in"}
          </button>
          {message && <p className="Login__message" role="status">{message}</p>}

          <p className="Login__signup">
            New to Solarex? <Link to="/signup">Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}