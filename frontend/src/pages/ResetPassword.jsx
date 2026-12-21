import { useState } from "react";
import { PageLoader } from "../components/auth/ProtectedRoute.jsx";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import TextField from "../components/ui/TextField.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

// The email link signs the visitor in with a short-lived recovery session, then lands here.
export default function ResetPassword() {
  const { user, loading, updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading) return <PageLoader />;
  if (!user) {
    return (
      <AuthLayout title="Link expired" subtitle="This reset link is no longer valid. Request a new one and try again.">
        <Button href="/forgot-password">Request a new link</Button>
      </AuthLayout>
    );
  }
  if (done) {
    return <AuthLayout title="Password updated" subtitle="You can keep shopping."><Button href="/account">Go to your account</Button></AuthLayout>;
  }

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters");
    if (password !== confirm) return setError("Passwords do not match");
    setBusy(true);
    try {
      await updatePassword(password);
      setDone(true);
    } catch (err) {
      setError(err.message || "Could not update your password");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="New password" subtitle="Choose a password with at least 8 characters.">
      <form onSubmit={submit} className="space-y-6" noValidate>
        <TextField id="new-password" label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <TextField id="new-confirm" label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <p role="alert" className="text-sm text-[#9b4a3c]">{error}</p>}
        <Button as="button" type="submit" disabled={busy} className="w-full disabled:opacity-60">{busy ? "Saving" : "Update password"}</Button>
      </form>
    </AuthLayout>
  );
}
