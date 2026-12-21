import { STATUS_LABEL, STEPS } from "./orderStatus.js";

export default function OrderTimeline({ status }) {
  if (status === "cancelled") return <p className="text-sm text-stone">This order was cancelled.</p>;
  const current = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {STEPS.map((step, i) => (
        <li key={step} aria-current={i === current ? "step" : undefined} className="text-sm">
          <div className={`mb-3 h-0.5 ${i <= current ? "bg-ink" : "bg-line"}`} />
          <span className={i <= current ? "text-ink" : "text-stone"}>{STATUS_LABEL[step]}</span>
        </li>
      ))}
    </ol>
  );
}
