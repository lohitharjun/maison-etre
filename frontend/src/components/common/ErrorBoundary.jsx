import { Component } from "react";

// Catches a crash inside a page so the visitor sees a message and a way out instead of a blank screen.
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error(error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main>
        <div className="mx-auto max-w-xl px-5 py-32 text-center">
          <h1 className="font-display text-5xl font-light">Something went wrong</h1>
          <p className="mt-4 text-stone">Please try again. If it keeps happening, come back in a few minutes.</p>
          <a href="/" className="mt-10 inline-flex bg-ink px-8 py-3.5 text-sm tracking-wide text-ivory transition-colors hover:bg-taupe hover:text-ink">Back to the shop</a>
        </div>
      </main>
    );
  }
}
