'use client';

import React from 'react';
import { RotateCcw } from 'lucide-react';

interface SectionErrorBoundaryProps {
  children: React.ReactNode;
  title: string;
  description: string;
  retryLabel: string;
}

interface SectionErrorBoundaryState {
  hasError: boolean;
}

export class SectionErrorBoundary extends React.Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  constructor(props: SectionErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): SectionErrorBoundaryState {
    return { hasError: true };
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-[20px] bg-canvas border border-border-subtle p-6 text-center space-y-3"
        >
          <h3 className="font-display text-base font-semibold text-fern-950">
            {this.props.title}
          </h3>
          <p className="text-xs sm:text-sm text-ink-muted">
            {this.props.description}
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center gap-1.5 rounded-full bg-fern-900 hover:bg-fern-700 text-white px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{this.props.retryLabel}</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
