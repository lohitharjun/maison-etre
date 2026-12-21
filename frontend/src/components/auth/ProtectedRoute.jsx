import { Navigate, useLocation } from "react-router-dom";
import Container from "../layout/Container.jsx";
import Button from "../ui/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export function PageLoader() {
  return (
    <main>
      <Container className="py-32 text-center text-stone">
        <p role="status">Loading</p>
      </Container>
    </main>
  );
}

function Forbidden() {
  return (
    <main>
      <Container className="py-32 text-center">
        <h1 className="font-display text-5xl font-light">Admin access required</h1>
        <p className="mx-auto mt-4 max-w-sm text-stone">Your account doesn't have permission to view this page.</p>
        <Button href="/" className="mt-10">Back to the shop</Button>
      </Container>
    </main>
  );
}

// <ProtectedRoute> needs a signed-in user. <ProtectedRoute adminOnly> also needs the admin role.
// This is for experience only: the API and the database enforce the same rules again.
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (adminOnly && !isAdmin) return <Forbidden />;
  return children;
}
