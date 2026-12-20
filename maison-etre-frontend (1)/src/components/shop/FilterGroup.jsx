import { ChevronDown } from "lucide-react";

export default function FilterGroup({ title, children, defaultOpen = true }) {
  return (
    <details open={defaultOpen} className="group border-b border-line py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={16} strokeWidth={1.5} className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-5">{children}</div>
    </details>
  );
}
