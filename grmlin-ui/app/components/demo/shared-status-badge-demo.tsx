"use client";

import { StatusBadge } from "@/registry/components/ui/shared-status-badge";

export default function SharedStatusBadgeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge tone="green">Active</StatusBadge>
      <StatusBadge tone="orange">Past due</StatusBadge>
      <StatusBadge tone="red">Failed</StatusBadge>
      <StatusBadge tone="blue">In progress</StatusBadge>
      <StatusBadge tone="grey">Draft</StatusBadge>
    </div>
  );
}
