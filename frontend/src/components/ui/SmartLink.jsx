import { Link } from "react-router-dom";

// Internal paths ("/shop") use client-side routing, everything else is a normal anchor.
export default function SmartLink({ href = "#", children, ...props }) {
  return href.startsWith("/") ? (
    <Link to={href} {...props}>{children}</Link>
  ) : (
    <a href={href} {...props}>{children}</a>
  );
}
