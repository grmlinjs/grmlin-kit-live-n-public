"use client";

import * as React from "react";

import { Button } from "@/registry/components/ui/button";
import { ConfirmProvider, useConfirm } from "@/registry/components/ui/shared-confirm-dialog";

function DeleteButton() {
  const confirm = useConfirm();
  const [result, setResult] = React.useState<string>("");

  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="destructive"
        onClick={async () => {
          const ok = await confirm({
            title: "Delete this project?",
            description: "Its pages and files go too. This can't be undone.",
            destructive: true,
          });
          setResult(ok ? "Deleted." : "Kept.");
        }}
      >
        Delete project
      </Button>
      {result && <p className="text-sm text-muted-foreground">{result}</p>}
    </div>
  );
}

export default function DialogGrmlinConfirm() {
  // In an app, <ConfirmProvider> wraps the whole app once.
  return (
    <ConfirmProvider>
      <DeleteButton />
    </ConfirmProvider>
  );
}
