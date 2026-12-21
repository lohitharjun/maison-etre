import SmartLink from "../ui/SmartLink.jsx";

export default function Wordmark({ className = "" }) {
  return (
    <SmartLink href="/" aria-label="Maison Étre home" className={`font-display text-2xl uppercase tracking-[0.28em] ${className}`}>
      Maison Étre
    </SmartLink>
  );
}
