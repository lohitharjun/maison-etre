import SmartLink from "./SmartLink.jsx";

export default function SectionHeading({ title, linkLabel, href = "#" }) {
  return (
    <div className="mb-10 flex items-end justify-between gap-6">
      <h2 className="font-display text-4xl font-light leading-none md:text-5xl">{title}</h2>
      {linkLabel && (
        <SmartLink href={href} className="shrink-0 text-sm underline decoration-line underline-offset-8 transition-colors hover:decoration-ink">
          {linkLabel}
        </SmartLink>
      )}
    </div>
  );
}
