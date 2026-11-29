"use client";

import { Button } from "@/registry/components/ui/button";
import {
  SaveFeedbackProvider,
  useSaveFeedback,
} from "@/registry/components/ui/shared-save-feedback";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function SaveButtons() {
  const save = useSaveFeedback();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button onClick={() => save(() => wait(700))}>Save</Button>
      <Button
        variant="outline"
        onClick={() =>
          save(async () => {
            await wait(700);
            return { warning: "Invite created, but the email wasn't sent." };
          })
        }
      >
        Save with a problem
      </Button>
      <Button
        variant="destructive"
        onClick={() =>
          save(async () => {
            await wait(700);
            throw new Error("The server couldn't save your changes.");
          })
        }
      >
        Save that fails
      </Button>
    </div>
  );
}

export default function SharedSaveFeedbackDemo() {
  // In an app, <SaveFeedbackProvider> wraps the whole app once.
  return (
    <SaveFeedbackProvider>
      <SaveButtons />
    </SaveFeedbackProvider>
  );
}
