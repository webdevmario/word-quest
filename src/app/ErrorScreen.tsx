import { Component } from "react";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

/** Shown instead of a blank page when a screen breaks or its code doesn't download. */
export class ErrorScreen extends Component<{ children: ReactNode }, { broken: boolean }> {
  override state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  override render() {
    if (!this.state.broken) {
      return this.props.children;
    }
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display text-3xl font-semibold text-parchment-50">That page didn’t open</h1>
        <p className="text-lg text-parchment-200" role="alert">
          Check the internet and open Word Quest again. Points you already earned are still here.
        </p>
        <Button variant="gilt" size="lg" onClick={() => window.location.reload()}>
          Open it again
        </Button>
      </main>
    );
  }
}
