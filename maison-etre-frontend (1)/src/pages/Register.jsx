import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import { PageLoader } from "../components/auth/ProtectedRoute.jsx";
import TextField from "../components/ui/TextField.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { user, loading, configured, signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState(false);

  if (loading) return <PageLoader />;
  if (user && !confirmEmail) return <Navigate to="/" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email address";
    if (form.password.length < 8) next.password = "Use at least 8 characters";
    if (form.confirm !== form.password) next.confirm = "Passwords do not match";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setBusy(true);
    try {
      const { needsConfirmation } = await signUp({ email: form.email.trim(), password: form.password, fullName: form.fullName.trim() });
      if (needsConfirmation) setConfirmEmail(true);
      else navigate("/", { replace: true });
    } catch (err) {
      setFormError(err.message || "Could not create your account");
    } finally {
      setBusy(false);
    }
  };

  if (confirmEmail) {
    return (
      <AuthLayout title="Check your email" subtitle={`We sent a confirmation link to ${form.email.trim()}. Open it, then sign in.`}>
        <Button href="/login">Go to sign in</Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="Save your details and follow your orders."
      footer={<>Already have an account? <Link to="/login" className="text-ink underline underline-offset-4">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-6" noValidate>
        <TextField id="reg-name" label="Full name" autoComplete="name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
        <TextField id="reg-email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
        <TextField id="reg-password" label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password} hint="At least 8 characters" />
        <TextField id="reg-confirm" label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
        {formError && <p role="alert" className="text-sm text-[#9b4a3c]">{formError}</p>}
        <Button as="button" type="submit" disabled={busy || !configured} className="w-full disabled:opacity-50">
          {busy ? "Creating account" : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
