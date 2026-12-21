// Works with the address snapshot stored on an order (snake_case) and with saved addresses (camelCase).
export default function AddressBlock({ a }) {
  const name = a.full_name ?? a.fullName;
  const postal = a.postal_code ?? a.postalCode;
  return (
    <address className="text-sm not-italic leading-relaxed text-stone">
      <span className="text-ink">{name}</span><br />
      {a.line1}<br />
      {a.line2 && <>{a.line2}<br /></>}
      {a.city}{a.state ? `, ${a.state}` : ""} {postal}<br />
      {a.country}{a.phone && <><br />{a.phone}</>}
    </address>
  );
}
