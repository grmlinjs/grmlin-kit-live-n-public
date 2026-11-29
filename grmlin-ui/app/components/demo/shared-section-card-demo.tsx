"use client";

import { Button } from "@/registry/components/ui/button";
import {
  Section,
  SectionRow,
} from "@/registry/components/ui/shared-section-card";
import { StatusBadge } from "@/registry/components/ui/shared-status-badge";

export default function SharedSectionCardDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Section
        title="General"
        description="Your space's name and address."
        actions={
          <Button variant="outline" size="sm">
            Edit
          </Button>
        }
      >
        <SectionRow label="Name">Acme Studio</SectionRow>
        <SectionRow label="Address">/space/acme</SectionRow>
        <SectionRow label="Plan">
          <StatusBadge tone="green">Active</StatusBadge>
        </SectionRow>
      </Section>
    </div>
  );
}
