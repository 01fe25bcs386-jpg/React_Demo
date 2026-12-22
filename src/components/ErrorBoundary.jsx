import React from "react";
export default class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error("UI rendering error:", error, info); }
  render() {
    if (this.state.hasError) return <main className="container"><h2>Something went wrong.</h2><p>Please refresh the page.</p></main>;
    return this.props.children;
  }
}