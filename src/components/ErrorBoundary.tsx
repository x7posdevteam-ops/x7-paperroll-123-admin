import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#f5f5f5', minHeight: '200px' }}>
          <span style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#d51f2c' }}>Something went wrong</span>
          <span style={{ fontSize: 14, textAlign: 'center', marginBottom: 20, color: '#666' }}>
            {this.state.error?.message || 'An unexpected error occurred'}
          </span>
          <button
            style={{ backgroundColor: '#d51f2c', padding: '10px 20px', borderRadius: 5, color: 'white', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}
            onClick={this.handleRetry}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
