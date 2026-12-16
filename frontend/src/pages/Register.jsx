import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import useAuth from "../hooks/useAuth";
import { isEmail } from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    department: "",
    password: "",
  });
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.full_name.trim().length < 2 || form.full_name.trim().length > 100)
      return setError("Full name must be between 2 and 100 characters.");
    if (!isEmail(form.email)) return setError("Enter a valid email address.");
    if (form.department.trim().length > 50)
      return setError("Department must be 50 characters or fewer.");
    if (form.password.length < 8 || !/\d/.test(form.password))
      return setError("Use at least 8 characters, including a number.");
    if (form.password !== confirm) return setError("Passwords do not match.");
    if (!accepted) return setError("Please agree to the Terms and Conditions.");
    setBusy(true);
    try {
      await register({ ...form, full_name: form.full_name.trim(), email: form.email.trim(), department: form.department.trim() });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <AuthCard
        title="Create your account"
        description="Register with your work email to start using LeaveMate."
      >
        <form onSubmit={submit}>
          <Alert>{error}</Alert>
          <Input
            label="Full name"
            minLength={2}
            maxLength={100}
            autoComplete="name"
            placeholder="Your full name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
          />
          <Input
            label="Work email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <label className="field">
            <span>Department</span>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              required
            >
              <option value="" disabled>
                Select department
              </option>
              <option>Engineering</option>
              <option>Human Resources</option>
              <option>Finance</option>
              <option>Marketing</option>
              <option>Operations</option>
              <option>Other</option>
            </select>
          </label>
          <PasswordInput
            label="Password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
          <small className="password-hint">
            At least 8 characters, with a number.
          </small>
          <label className="consent">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
            />
            <span>
              I agree to the <Link to="/terms">Terms and Conditions</Link>
            </span>
          </label>
          <Button disabled={busy} type="submit">
            {busy ? "Creating account…" : "Create account"}
          </Button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
        <p className="role-hint">
          New accounts start as Employee. HR manages elevated roles and team assignments.
        </p>
      </AuthCard>
    </div>
  );
}
