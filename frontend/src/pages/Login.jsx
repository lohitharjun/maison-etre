import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import { PageLoader } from "../components/auth/ProtectedRoute.jsx";
import TextField from "../components/ui/TextField.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const safePath = (p) => (typeof p === "string" && p.startsWith("/") && !p.startsWith("//") ? p : "/");

export default function Login() {
  const { user, loading, configured, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const from = safePath(location.state?.from);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return <PageLoader />;
  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Could not sign in");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Welcome back."
      footer={<>New to Maison Étre? <Link to="/register" className="text-ink underline underline-offset-4">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-6" noValidate>
        <TextField id="login-email" label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField id="login-password" label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-sm text-[#9b4a3c]">{error}</p>}
        <p className="text-sm"><Link to="/forgot-password" className="text-stone underline underline-offset-4 hover:text-ink">Forgot your password?</Link></p>
        <Button as="button" type="submit" disabled={busy || !configured || !email || !password} className="w-full disabled:opacity-50">
          {busy ? "Signing in" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
