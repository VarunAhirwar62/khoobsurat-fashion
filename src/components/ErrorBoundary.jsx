import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("App error:", error, info?.componentStack);
  }

  componentDidUpdate(prev) {
    // Doosre page par jaane par dobara try
    if (this.state.hasError && prev.resetKey !== this.props.resetKey) this.setState({ hasError: false });
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className="mx-auto max-w-xl px-4 py-24 text-center" role="alert">
        <h1 className="text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-3 text-sm text-brown-light">
          Sorry, this page could not be shown. Please reload. If the problem continues, call or WhatsApp us on 8085559720.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="btn-primary">Reload page</button>
          <a href="/" className="btn-outline">Go to Home</a>
        </div>
      </section>
    );
  }
}