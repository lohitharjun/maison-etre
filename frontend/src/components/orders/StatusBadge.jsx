import { STATUS_LABEL } from "./orderStatus.js";

const tone = { pending: "bg-sand", processing: "bg-sand", shipped: "bg-taupe/50", delivered: "bg-ink text-ivory", cancelled: "border border-line text-stone" };

export default function StatusBadge({ status }) {
  return <span className={`inline-block px-3 py-1 text-xs ${tone[status] ?? "bg-sand"}`}>{STATUS_LABEL[status] ?? status}</span>;
}
