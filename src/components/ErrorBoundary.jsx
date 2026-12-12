import React from 'react';
import { Button } from '../components/Button/Button';
import { Card } from '../components/Card/Card';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 'var(--space-6)' }}>
          <Card style={{ maxWidth: 460, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h1 className="display-h1">Something went wrong</h1>
            <p className="muted">
              An unexpected display error occurred. Your library data is safely saved in your browser.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-2)', justifyContent: 'center' }}>
              <Button onClick={() => this.setState({ hasError: false })}>Try again</Button>
              <Button variant="secondary" onClick={() => { window.location.href = '/'; }}>
                Go to home
              </Button>
            </div>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}
