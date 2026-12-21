import { NavLink, Outlet } from "react-router-dom";
import Container from "../../components/layout/Container.jsx";

const links = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/inventory", label: "Inventory" },
];

export default function AdminLayout() {
  return (
    <main>
      <Container className="pb-20 pt-8 md:pb-28 md:pt-12">
        <nav aria-label="Admin" className="mb-10 flex flex-wrap gap-x-8 gap-y-2 border-b border-line pb-4 text-sm">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? "underline underline-offset-8" : "text-stone transition-colors hover:text-ink")}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <Outlet />
      </Container>
    </main>
  );
}
