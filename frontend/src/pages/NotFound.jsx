import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";

export default function NotFound() {
  return (
    <main>
      <Container className="py-32 text-center">
        <h1 className="font-display text-6xl font-light">Page not found</h1>
        <p className="mt-4 text-stone">The page you're looking for doesn't exist or has moved.</p>
        <Button href="/shop" className="mt-10">Shop all pieces</Button>
      </Container>
    </main>
  );
}
