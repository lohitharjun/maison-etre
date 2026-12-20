import { useEffect, useState } from "react";
import Container from "../components/layout/Container.jsx";
import TextField from "../components/ui/TextField.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Account() {
  const { user, profile, isAdmin, updateProfile, signOut } = useAuth();
  const [fullName, setFullName] = useState(profile?.fullName ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [status, setStatus] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFullName(profile?.fullName ?? "");
    setPhone(profile?.phone ?? "");
  }, [profile]);

  const save = async (e) => {
    e.preventDefault();
    setStatus({ type: "", text: "" });
    setBusy(true);
    try {
      await updateProfile({ fullName: fullName.trim(), phone: phone.trim() || null });
      setStatus({ type: "ok", text: "Profile saved" });
    } catch (err) {
      setStatus({ type: "error", text: err.details?.[0]?.message ?? err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <Container className="pb-20 pt-10 md:pb-28 md:pt-16">
        <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Your account</h1>

        <div className="mt-14 grid gap-14 lg:grid-cols-12">
          <form onSubmit={save} className="space-y-6 lg:col-span-6" noValidate>
            <h2 className="font-display text-3xl font-light">Profile</h2>
            <TextField id="acc-email" label="Email" value={user.email ?? ""} readOnly disabled hint="Your sign-in email" />
            <TextField id="acc-name" label="Full name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <TextField id="acc-phone" label="Phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <div className="flex items-center gap-5">
              <Button as="button" type="submit" disabled={busy}>{busy ? "Saving" : "Save changes"}</Button>
              <p role="status" className={`text-sm ${status.type === "error" ? "text-[#9b4a3c]" : "text-stone"}`}>{status.text}</p>
            </div>
          </form>

          <div className="space-y-8 lg:col-span-5 lg:col-start-8">
            <section>
              <h2 className="font-display text-3xl font-light">Orders</h2>
              <p className="mt-3 text-sm text-stone">Track an order or see what you have bought.</p>
              <Button href="/orders" variant="outline" className="mt-6">Order history</Button>
            </section>
            <section>
              <h2 className="font-display text-3xl font-light">Session</h2>
              <p className="mt-3 text-sm text-stone">Signed in as {user.email}.</p>
              <Button as="button" variant="outline" onClick={signOut} className="mt-6">Sign out</Button>
            </section>
            {isAdmin && (
              <section>
                <h2 className="font-display text-3xl font-light">Store admin</h2>
                <p className="mt-3 text-sm text-stone">Manage products and stock.</p>
                <Button href="/admin" className="mt-6">Open admin</Button>
              </section>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
