import { Component } from 'react';
import WebGLFallback from './WebGLFallback.jsx';

export default class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unable to load the 3D PC model.',
    };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('[IntroScene] ErrorBoundary caught:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return <WebGLFallback reason={`3D scene error: ${this.state.message}`} />;
    }
    return this.props.children;
  }
}
