export default function TextField({ id, label, error, hint, className = "", ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm">{label}</label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full border bg-transparent px-4 py-3 text-base placeholder:text-stone focus:border-ink focus:outline-none ${error ? "border-[#9b4a3c]" : "border-line"}`}
        {...props}
      />
      {hint && !error && <p className="mt-2 text-xs text-stone">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[#9b4a3c]">{error}</p>}
    </div>
  );
}
