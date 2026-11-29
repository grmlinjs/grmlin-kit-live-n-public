// A subscription's state as a status badge: "● Active", "● Past due"…
// The same words and colours everywhere (Billing page, Studio → Tenants).
import { StatusBadge, type StatusTone } from "~ui/shared/shared-status-badge"

const STATUS: Record<string, [StatusTone, string]> = {
  active: ["green", "Active"],
  trialing: ["blue", "Trial"],
  past_due: ["orange", "Past due"],
  unpaid: ["red", "Unpaid"],
  incomplete: ["orange", "Incomplete"],
  paused: ["grey", "Paused"],
  canceled: ["grey", "Canceled"],
  incomplete_expired: ["grey", "Expired"],
}

export function SubscriptionStatus({ status }: { status: string }) {
  const [tone, label] = STATUS[status] ?? ["grey", status.replace(/_/g, " ")]
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}
