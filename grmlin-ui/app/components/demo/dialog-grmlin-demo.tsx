"use client";

import * as React from "react";

import { Button, buttonVariants } from "@/registry/components/ui/button";
import { Input } from "@/registry/components/ui/input";
import { Label } from "@/registry/components/ui/label";
import {
  SharedDialogBody,
  SharedDialogHeading,
} from "@/registry/components/ui/shared-dialog-layout";
import { SharedFullscreenDialog } from "@/registry/components/ui/shared-fullscreen-dialog";

export default function DialogGrmlinDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <SharedFullscreenDialog
      open={open}
      onOpenChange={setOpen}
      trigger={<span>Edit profile</span>}
      triggerClassName={buttonVariants({ variant: "outline" })}
      historyKey="demoProfile"
    >
      <SharedDialogBody>
        <SharedDialogHeading
          title="Edit profile"
          description="Full screen on phones, a centred box on desktop. The back button closes it."
        />
        <div className="grid gap-2">
          <Label htmlFor="dg-name">Name</Label>
          <Input id="dg-name" defaultValue="Ada Owner" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="dg-email">Email</Label>
          <Input id="dg-email" type="email" defaultValue="ada@example.com" />
        </div>
        <Button onClick={() => setOpen(false)}>Save</Button>
      </SharedDialogBody>
    </SharedFullscreenDialog>
  );
}
