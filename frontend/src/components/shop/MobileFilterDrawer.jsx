import { useEffect } from "react";
import { X } from "lucide-react";
import FilterPanel from "./FilterPanel.jsx";

export default function MobileFilterDrawer({ open, onClose, resultCount, onClear, hasActive, ...panelProps }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-ivory">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-3xl font-light">Filters</h2>
          <button onClick={onClose} aria-label="Close filters" className="p-2"><X size={22} strokeWidth={1.5} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5">
          <FilterPanel idPrefix="m" {...panelProps} />
        </div>
        <div className="flex gap-3 border-t border-line p-5">
          {hasActive && (
            <button onClick={onClear} className="border border-ink px-5 py-3.5 text-sm">Clear</button>
          )}
          <button onClick={onClose} className="flex-1 bg-ink py-3.5 text-sm text-ivory">
            Show {resultCount} {resultCount === 1 ? "piece" : "pieces"}
          </button>
        </div>
      </div>
    </div>
  );
}
