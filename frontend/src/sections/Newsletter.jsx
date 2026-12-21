import { useState } from "react";
import Container from "../components/layout/Container.jsx";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    // TODO: POST to the backend once the Express API exists.
    setDone(true);
  };

  return (
    <section className="bg-ink text-ivory">
      <Container className="grid gap-10 py-20 md:grid-cols-2 md:items-end md:py-28">
        <div>
          <h2 className="font-display text-5xl font-light leading-[1.02] md:text-6xl">Join the list</h2>
          <p className="mt-5 max-w-sm leading-relaxed text-ivory/70">
            New arrivals and private sales, once a month. Nothing else.
          </p>
        </div>
        {done ? (
          <p role="status" className="font-display text-3xl font-light">Thank you. You're on the list.</p>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full border-b border-ivory/40 bg-transparent py-3 text-base placeholder:text-ivory/50 focus:border-ivory focus:outline-none"
              />
            </div>
            <button type="submit" className="bg-ivory px-8 py-3.5 text-sm tracking-wide text-ink transition-colors duration-300 hover:bg-taupe">
              Subscribe
            </button>
          </form>
        )}
      </Container>
    </section>
  );
}
