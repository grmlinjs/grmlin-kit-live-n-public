"use client";

import * as React from "react";

import { Button, buttonVariants } from "@/registry/components/ui/button";
import { Input } from "@/registry/components/ui/input";
import { Label } from "@/registry/components/ui/label";
import { Textarea } from "@/registry/components/ui/textarea";
import {
  SharedDialogForm,
  SharedDialogHeading,
} from "@/registry/components/ui/shared-dialog-layout";
import { SharedFullscreenDialog } from "@/registry/components/ui/shared-fullscreen-dialog";

export default function DialogGrmlinForm() {
  const [open, setOpen] = React.useState(false);

  return (
    <SharedFullscreenDialog
      open={open}
      onOpenChange={setOpen}
      trigger={<span>New project</span>}
      triggerClassName={buttonVariants()}
      historyKey="demoNewProject"
    >
      <SharedDialogForm
        onSubmit={(e) => {
          e.preventDefault();
          setOpen(false);
        }}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create project</Button>
          </>
        }
      >
        <SharedDialogHeading
          title="New project"
          description="The fields scroll; the buttons stay pinned at the bottom."
        />
        <div className="grid gap-2">
          <Label htmlFor="dgf-name">Name</Label>
          <Input id="dgf-name" placeholder="Website redesign" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="dgf-client">Client</Label>
          <Input id="dgf-client" placeholder="Hale Partners" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="dgf-notes">Notes</Label>
          <Textarea id="dgf-notes" rows={6} placeholder="What's this project about?" />
        </div>
      </SharedDialogForm>
    </SharedFullscreenDialog>
  );
}
