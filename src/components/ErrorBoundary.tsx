import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Application error caught by ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-white text-[#111111] flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Something went sideways.</h1>
          <p className="text-sm text-[#5f646d] max-w-sm mb-6">
            A quick refresh should bring everything back to normal.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-[#111111] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Refresh page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
