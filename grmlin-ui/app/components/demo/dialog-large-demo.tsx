"use client";

import * as React from "react";

import { Badge } from "@/registry/components/ui/badge";
import { buttonVariants } from "@/registry/components/ui/button";
import {
  SharedDialogBody,
  SharedDialogHeading,
} from "@/registry/components/ui/shared-dialog-layout";
import { SharedFullscreenDialogLarge } from "@/registry/components/ui/shared-fullscreen-dialog-large";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/components/ui/table";

const PEOPLE = [
  { name: "Kofi Mensah", email: "kofi@grmlin.example", role: "Admin", seen: "Today" },
  { name: "Lena Ortiz", email: "lena@grmlin.example", role: "Member", seen: "Yesterday" },
  { name: "Victor Hale", email: "victor@halepartners.example", role: "Guest", seen: "3 days ago" },
  { name: "Maya Chen", email: "maya@grmlin.example", role: "Member", seen: "Last week" },
  { name: "Tom Becker", email: "tom@grmlin.example", role: "Member", seen: "Last week" },
];

export default function DialogLargeDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <SharedFullscreenDialogLarge
      open={open}
      onOpenChange={setOpen}
      trigger={<span>View team</span>}
      triggerClassName={buttonVariants({ variant: "outline" })}
      historyKey="demoTeam"
    >
      <SharedDialogBody width="large">
        <SharedDialogHeading
          title="Team"
          description="The large dialog: for tables and side-by-side content."
        />
        <div className="overflow-hidden rounded-lg bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last seen</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PEOPLE.map((p) => (
                <TableRow key={p.email}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="text-muted-foreground">{p.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{p.role}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.seen}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </SharedDialogBody>
    </SharedFullscreenDialogLarge>
  );
}
