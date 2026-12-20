import Container from "../layout/Container.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function AuthLayout({ title, subtitle, children, footer }) {
  const { configured } = useAuth();
  return (
    <main>
      <Container className="py-14 md:py-24">
        <div className="mx-auto max-w-md">
          <h1 className="font-display text-5xl font-light leading-none md:text-6xl">{title}</h1>
          {subtitle && <p className="mt-4 text-stone">{subtitle}</p>}
          {!configured && (
            <p role="alert" className="mt-8 border border-line bg-sand p-4 text-sm">
              Sign-in isn't set up yet. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code> and restart the dev server.
            </p>
          )}
          <div className="mt-10">{children}</div>
          {footer && <p className="mt-8 text-sm text-stone">{footer}</p>}
        </div>
      </Container>
    </main>
  );
}
