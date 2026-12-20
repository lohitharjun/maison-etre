import { useState } from "react";
import TextField from "../ui/TextField.jsx";
import Button from "../ui/Button.jsx";
import { api } from "../../lib/api.js";

const COUNTRIES = [["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["AE", "United Arab Emirates"], ["SG", "Singapore"], ["AU", "Australia"], ["CA", "Canada"]];
const EMPTY = { fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "IN" };

// Creates a delivery address. A phone number is required because the courier calls before delivering.
export default function AddressForm({ makeDefault = false, onSaved, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Enter the recipient's name";
    if (form.phone.replace(/\D/g, "").length < 7) next.phone = "Enter a phone number the courier can call";
    if (!form.line1.trim()) next.line1 = "Enter the street address";
    if (!form.city.trim()) next.city = "Enter the city";
    if (!form.postalCode.trim()) next.postalCode = "Enter the postal code";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    setFormError("");
    try {
      const res = await api("/addresses", {
        method: "POST",
        body: {
          fullName: form.fullName.trim(), phone: form.phone.trim(), line1: form.line1.trim(), line2: form.line2.trim() || null,
          city: form.city.trim(), state: form.state.trim() || null, postalCode: form.postalCode.trim(), country: form.country, isDefault: makeDefault,
        },
      });
      onSaved(res.data);
    } catch (err) {
      setFormError(err.details?.[0]?.message ?? err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2" aria-label="New delivery address">
      <TextField id="ad-name" label="Full name" autoComplete="name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} className="sm:col-span-2" />
      <TextField id="ad-phone" label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} hint="Used by the courier for cash on delivery" className="sm:col-span-2" />
      <TextField id="ad-line1" label="Address" autoComplete="address-line1" value={form.line1} onChange={set("line1")} error={errors.line1} className="sm:col-span-2" />
      <TextField id="ad-line2" label="Apartment, landmark (optional)" autoComplete="address-line2" value={form.line2} onChange={set("line2")} className="sm:col-span-2" />
      <TextField id="ad-city" label="City" autoComplete="address-level2" value={form.city} onChange={set("city")} error={errors.city} />
      <TextField id="ad-state" label="State (optional)" autoComplete="address-level1" value={form.state} onChange={set("state")} />
      <TextField id="ad-postal" label="Postal code" autoComplete="postal-code" value={form.postalCode} onChange={set("postalCode")} error={errors.postalCode} />
      <div>
        <label htmlFor="ad-country" className="mb-2 block text-sm">Country</label>
        <select id="ad-country" value={form.country} onChange={set("country")} className="w-full border border-line bg-transparent px-4 py-3 text-base focus:border-ink focus:outline-none">
          {COUNTRIES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
      </div>
      {formError && <p role="alert" className="text-sm text-[#9b4a3c] sm:col-span-2">{formError}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <Button as="button" type="submit" disabled={busy} className="disabled:opacity-60">{busy ? "Saving" : "Save address"}</Button>
        {onCancel && <Button as="button" type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
