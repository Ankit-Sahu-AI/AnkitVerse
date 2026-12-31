import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error);
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
          <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            This view failed to load. Please refresh the page or return home.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary-soft mt-6 inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)]"
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
