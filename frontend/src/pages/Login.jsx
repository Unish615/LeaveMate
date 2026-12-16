import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import useAuth from "../hooks/useAuth";
import { isEmail } from "../utils/validators";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!isEmail(form.email)) return setError("Enter a valid email address.");
    setBusy(true);
    try {
      await login({ ...form, email: form.email.trim() });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <AuthCard title="Log in" description="Use your work email and password.">
        <form onSubmit={submit}>
          <Alert>{error}</Alert>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <PasswordInput
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <div className="login-options">
            <label className="remember">
              <input type="checkbox" /> Remember me
            </label>
            <Link className="forgot-password" to="/forgot-password">
              Forgot password?
            </Link>
          </div>
          <Button disabled={busy} type="submit">
            {busy ? "Logging in…" : "Log in"}
          </Button>
        </form>
        <p className="auth-hint">
          Employees, managers and HR use the same login.
        </p>
        <p className="auth-switch">
          New to LeaveMate? <Link to="/register">Create an account</Link>
        </p>
      </AuthCard>
      <p className="auth-terms">
        By logging in you agree to the{" "}
        <Link to="/terms">Terms and Conditions</Link>
      </p>
    </div>
  );
}
