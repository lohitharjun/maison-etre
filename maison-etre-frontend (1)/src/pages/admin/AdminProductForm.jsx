import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";
import TextField from "../../components/ui/TextField.jsx";
import useAsync from "../../hooks/useAsync.js";
import { api } from "../../lib/api.js";

const BLANK = {
  name: "", categoryId: "", slug: "", description: "", material: "", fit: "", price: "", compareAtPrice: "", sizes: "",
  colors: [{ name: "", hex: "#0a0a0a" }], stockQuantity: "0", tag: "", isFeatured: false, isActive: true, imageUrls: [""],
};

const toForm = (p) => ({
  name: p.name, categoryId: "", slug: p.slug, description: p.description ?? "", material: p.material ?? "", fit: p.fit ?? "",
  price: String(p.price), compareAtPrice: p.compareAtPrice == null ? "" : String(p.compareAtPrice), sizes: p.sizes.join(", "),
  colors: p.colors.length ? p.colors : [{ name: "", hex: "#0a0a0a" }], stockQuantity: String(p.stock), tag: p.tag ?? "",
  isFeatured: p.isFeatured, isActive: p.isActive, imageUrls: [],
});

// A separate form instance per product, so moving between "Edit" and "New product" never carries values over.
export default function AdminProductForm() {
  const { id } = useParams();
  return <ProductForm key={id ?? "new"} id={id} />;
}

function ProductForm({ id }) {
  const isNew = !id;
  const navigate = useNavigate();
  const { data: categories } = useAsync(async () => (await api("/categories")).data, []);
  const { data: existing, loading, reload } = useAsync(async () => (isNew ? null : (await api(`/admin/products/${id}`)).data), [id]);

  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [newImage, setNewImage] = useState("");

  useEffect(() => { if (existing) setForm(toForm(existing)); }, [existing]);
  useEffect(() => {
    // the product list does not tell us the category id, so match it by slug
    if (existing && categories) setForm((f) => ({ ...f, categoryId: categories.find((c) => c.slug === existing.category)?.id ?? "" }));
  }, [existing, categories]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const setColor = (i, patch) => setForm((f) => ({ ...f, colors: f.colors.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));

  const payload = () => ({
    categoryId: form.categoryId,
    name: form.name.trim(),
    ...(isNew && form.slug.trim() ? { slug: form.slug.trim() } : {}),
    description: form.description.trim() || null,
    material: form.material.trim() || null,
    fit: form.fit.trim() || null,
    price: Number(form.price),
    compareAtPrice: form.compareAtPrice === "" ? null : Number(form.compareAtPrice),
    sizes: [...new Set(form.sizes.split(",").map((s) => s.trim()).filter(Boolean))],
    colors: form.colors.filter((c) => c.name.trim()).map((c) => ({ name: c.name.trim(), hex: c.hex })),
    stockQuantity: Number.parseInt(form.stockQuantity, 10) || 0,
    tag: form.tag.trim() || null,
    isFeatured: form.isFeatured,
    isActive: form.isActive,
  });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setFormError(""); setSaved(false);
    try {
      if (isNew) {
        const images = form.imageUrls.map((u) => u.trim()).filter(Boolean).map((url) => ({ url }));
        const res = await api("/admin/products", { method: "POST", body: { ...payload(), images } });
        navigate(`/admin/products/${res.data.id}`, { replace: true });
      } else {
        await api(`/admin/products/${id}`, { method: "PATCH", body: payload() });
        setSaved(true);
        reload();
      }
    } catch (err) {
      const byField = {};
      (err.details ?? []).forEach((d) => { byField[d.field.replace(/^body\./, "").split(".")[0]] ??= d.message; });
      setErrors(byField);
      setFormError(err.details ? "Please fix the highlighted fields." : err.message);
    } finally {
      setBusy(false);
    }
  };

  const addImage = async () => {
    if (!newImage.trim()) return;
    setFormError("");
    try { await api(`/admin/products/${id}/images`, { method: "POST", body: { url: newImage.trim(), isPrimary: !existing?.images.length } }); setNewImage(""); reload(); }
    catch (err) { setFormError(err.details?.[0]?.message ?? err.message); }
  };
  const removeImage = async (imageId) => {
    try { await api(`/admin/products/${id}/images/${imageId}`, { method: "DELETE" }); reload(); } catch (err) { setFormError(err.message); }
  };

  if (!isNew && loading && !existing) return <p role="status" className="text-stone">Loading</p>;
  const area = "w-full border border-line bg-transparent px-4 py-3 text-base focus:border-ink focus:outline-none";

  return (
    <div className="max-w-3xl">
      <Link to="/admin/products" className="text-sm text-stone underline underline-offset-4">All products</Link>
      <h1 className="mt-4 font-display text-6xl font-light leading-none md:text-7xl">{isNew ? "New product" : "Edit product"}</h1>

      <form onSubmit={submit} noValidate className="mt-12 space-y-8">
        <TextField id="p-name" label="Name" value={form.name} onChange={set("name")} error={errors.name} />
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="p-cat" className="mb-2 block text-sm">Category</label>
            <select id="p-cat" value={form.categoryId} onChange={set("categoryId")} aria-invalid={Boolean(errors.categoryId)} className={area}>
              <option value="">Choose</option>
              {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.categoryId && <p role="alert" className="mt-2 text-sm text-[#9b4a3c]">{errors.categoryId}</p>}
          </div>
          {isNew && <TextField id="p-slug" label="URL name (optional)" value={form.slug} onChange={set("slug")} error={errors.slug} hint="Made from the name if left empty" />}
        </div>
        <div>
          <label htmlFor="p-desc" className="mb-2 block text-sm">Description</label>
          <textarea id="p-desc" rows={4} value={form.description} onChange={set("description")} className={area} />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="p-material" label="Material" value={form.material} onChange={set("material")} />
          <TextField id="p-fit" label="Fit" value={form.fit} onChange={set("fit")} />
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          <TextField id="p-price" label="Price (USD)" type="number" step="0.01" min="0" value={form.price} onChange={set("price")} error={errors.price} />
          <TextField id="p-compare" label="Compare-at price" type="number" step="0.01" min="0" value={form.compareAtPrice} onChange={set("compareAtPrice")} error={errors.compareAtPrice} hint="Optional, must be higher" />
          <TextField id="p-stock" label="Stock" type="number" step="1" min="0" value={form.stockQuantity} onChange={set("stockQuantity")} error={errors.stockQuantity} />
        </div>
        <TextField id="p-sizes" label="Sizes" value={form.sizes} onChange={set("sizes")} error={errors.sizes} hint="Separate with commas, for example XS, S, M, L" />

        <fieldset>
          <legend className="mb-3 text-sm">Colours</legend>
          <div className="space-y-3">
            {form.colors.map((c, i) => (
              <div key={i} className="flex items-center gap-3">
                <input type="color" aria-label={`Colour ${i + 1} swatch`} value={c.hex} onChange={(e) => setColor(i, { hex: e.target.value })} className="h-11 w-14 border border-line bg-transparent p-1" />
                <input aria-label={`Colour ${i + 1} name`} placeholder="Name, for example Sand" value={c.name} onChange={(e) => setColor(i, { name: e.target.value })} className={`${area} max-w-xs`} />
                {form.colors.length > 1 && <button type="button" onClick={() => setForm((f) => ({ ...f, colors: f.colors.filter((_, j) => j !== i) }))} className="text-sm underline underline-offset-4">Remove</button>}
              </div>
            ))}
          </div>
          {errors.colors && <p role="alert" className="mt-2 text-sm text-[#9b4a3c]">{errors.colors}</p>}
          <button type="button" onClick={() => setForm((f) => ({ ...f, colors: [...f.colors, { name: "", hex: "#0a0a0a" }] }))} className="mt-3 text-sm underline underline-offset-4">Add colour</button>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="p-tag" label="Tag (optional)" value={form.tag} onChange={set("tag")} hint="For example New or Best seller" />
          <div className="flex flex-col justify-end gap-3 text-sm">
            <label className="flex items-center gap-3"><input type="checkbox" className="accent-ink" checked={form.isFeatured} onChange={set("isFeatured")} /> Featured</label>
            <label className="flex items-center gap-3"><input type="checkbox" className="accent-ink" checked={form.isActive} onChange={set("isActive")} /> Visible in the shop</label>
          </div>
        </div>

        <fieldset>
          <legend className="mb-3 text-sm">Images</legend>
          {isNew ? (
            <div className="space-y-3">
              {form.imageUrls.map((u, i) => (
                <input key={i} aria-label={`Image URL ${i + 1}`} placeholder="https://..." value={u} onChange={(e) => setForm((f) => ({ ...f, imageUrls: f.imageUrls.map((x, j) => (j === i ? e.target.value : x)) }))} className={area} />
              ))}
              <button type="button" onClick={() => setForm((f) => ({ ...f, imageUrls: [...f.imageUrls, ""] }))} className="text-sm underline underline-offset-4">Add another image</button>
              <p className="text-xs text-stone">The first image is the main one. Paste web addresses of the photos for now.</p>
            </div>
          ) : (
            <div>
              <ul className="space-y-2 text-sm">
                {existing?.images.map((img) => (
                  <li key={img.id} className="flex items-center justify-between gap-4 border-b border-line py-2">
                    <span className="truncate">{img.url}{img.isPrimary && <span className="ml-2 text-stone">(main)</span>}</span>
                    <button type="button" onClick={() => removeImage(img.id)} className="underline underline-offset-4" aria-label={`Remove image ${img.url}`}>Remove</button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex gap-3">
                <input aria-label="New image URL" placeholder="https://..." value={newImage} onChange={(e) => setNewImage(e.target.value)} className={area} />
                <Button as="button" type="button" variant="outline" onClick={addImage}>Add</Button>
              </div>
            </div>
          )}
        </fieldset>

        {formError && <p role="alert" className="text-sm text-[#9b4a3c]">{formError}</p>}
        <div className="flex items-center gap-5">
          <Button as="button" type="submit" disabled={busy} className="disabled:opacity-60">{busy ? "Saving" : isNew ? "Create product" : "Save changes"}</Button>
          <p role="status" className="text-sm text-stone">{saved ? "Saved" : ""}</p>
        </div>
      </form>
    </div>
  );
}
