'use client';

import { Component, type ReactNode } from 'react';

interface WebGLGuardProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface WebGLGuardState {
  hasError: boolean;
}

export class WebGLGuard extends Component<WebGLGuardProps, WebGLGuardState> {
  state: WebGLGuardState = { hasError: false };

  static getDerivedStateFromError(): WebGLGuardState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}
