import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import TextField from "../components/ui/TextField.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function ForgotPassword() {
  const { requestPasswordReset, configured } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestPasswordReset(email.trim());
      setSent(true); // same message whether or not the address has an account
    } catch (err) {
      setError(err.message || "Could not send the email. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="If an account exists for that address, we've sent a link to choose a new password.">
        <Button href="/login" variant="outline">Back to sign in</Button>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Reset password" subtitle="Enter your email and we'll send you a link." footer={<Link to="/login" className="text-ink underline underline-offset-4">Back to sign in</Link>}>
      <form onSubmit={submit} className="space-y-6" noValidate>
        <TextField id="forgot-email" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {error && <p role="alert" className="text-sm text-[#9b4a3c]">{error}</p>}
        <Button as="button" type="submit" disabled={busy || !configured || !email} className="w-full disabled:opacity-50">{busy ? "Sending" : "Send reset link"}</Button>
      </form>
    </AuthLayout>
  );
}
