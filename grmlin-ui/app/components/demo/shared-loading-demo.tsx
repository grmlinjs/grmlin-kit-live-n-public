"use client";

import * as React from "react";

import { Button } from "@/registry/components/ui/button";
import { SharedLoading } from "@/registry/components/ui/shared-loading";

export default function SharedLoadingDemo() {
  // Remount to restart the 12-second clock.
  const [key, setKey] = React.useState(0);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="w-full rounded-lg bg-card shadow-sm">
        <SharedLoading
          key={key}
          label="Loading invoices"
          onRetry={() => setKey((k) => k + 1)}
          reportHref="/docs/components/shared-loading"
        />
      </div>
      <Button variant="outline" size="sm" onClick={() => setKey((k) => k + 1)}>
        Restart (stuck shows after 12 seconds)
      </Button>
    </div>
  );
}
