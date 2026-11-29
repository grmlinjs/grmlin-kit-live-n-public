"use client";

import { Section, SectionEmpty } from "@/registry/components/ui/shared-section-card";

export default function SharedSectionCardEmpty() {
  return (
    <div className="w-full max-w-xl">
      <Section title="Invoices">
        <SectionEmpty
          title="No invoices yet"
          description="They show here after your first payment."
        />
      </Section>
    </div>
  );
}
