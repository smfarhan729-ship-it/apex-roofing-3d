import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Layers } from 'lucide-react';

interface Props {
  children: ReactNode;
  label?: string;
}

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('WebGL viewport fallback triggered:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#141418] p-8 text-center border border-[#F8FAFC]/10">
          <Layers className="w-8 h-8 text-[#F59E0B] mb-3" strokeWidth={1.25} />
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#F8FAFC]">
            {this.props.label || '3D Viewport Unavailable'}
          </p>
          <p className="mt-2 max-w-xs text-xs text-[#94A3B8]">
            Hardware acceleration is disabled in this browser context. All architectural specifications remain interactive below.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
