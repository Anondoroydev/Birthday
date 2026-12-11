import React from 'react';
import { Heart, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Something unexpected happened.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] w-full flex items-center justify-center bg-gradient-to-br from-rose-100 via-purple-100 to-pink-100 p-4">
          <div className="max-w-sm w-full bg-white rounded-2xl border-2 border-[#47233e] p-6 text-center shadow-xl">
            <div className="w-12 h-12 mx-auto rounded-full bg-pink-100 text-pink-600 flex items-center justify-center mb-3">
              <Heart className="w-6 h-6 fill-pink-500" />
            </div>
            <h2 className="text-lg font-extrabold text-[#47233e] mb-1.5">
              Oops, a tiny hiccup!
            </h2>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              We had trouble loading the birthday surprise. Tap below to reload cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Surprise</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
