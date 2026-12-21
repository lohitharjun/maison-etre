import Container from "./Container.jsx";
import Wordmark from "./Wordmark.jsx";

export default function Footer({ columns }) {
  return (
    <footer className="border-t border-line">
      <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Wordmark />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-stone">
            Clothing, footwear and accessories made to be kept. Quietly exceptional.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7">
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-5 text-sm font-medium">{col.title}</h3>
              <ul className="space-y-3 text-sm text-stone">
                {col.links.map((l) => (
                  <li key={l}><a href="#" className="transition-colors hover:text-ink">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-3 py-6 text-xs text-stone sm:flex-row sm:justify-between">
          <p>© 2026 Maison Étre. A fictional brand.</p>
          <p className="flex gap-6"><a href="#">Privacy</a><a href="#">Terms</a></p>
        </Container>
      </div>
    </footer>
  );
}
