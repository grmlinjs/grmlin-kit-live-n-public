// Money is integer cents everywhere in Grmlin (AGENTS.md rule 17). This is the one
// place cents become a display amount: never divide by 100 anywhere else, never
// store the divided value, never parseFloat money.
//
// "Cents" means the currency's smallest unit, as the payment providers count it:
// cents for USD and EUR, whole yen for JPY (no decimals), fils for KWD (three).
// So a price is the same number here, in grmlin.config.ts and at the provider.
//
//   formatCents(1200, "USD")   → "$12"
//   formatCents(1999, "EUR")   → "€19.99"
//   formatCents(1200, "JPY")   → "¥1,200"
//   formatCents(1250, "KWD")   → "KWD 1.250"

/** How many decimals a currency has (USD 2, JPY 0, KWD 3), from Intl's currency data. */
export function currencyDecimals(currency: string): number {
  return (
    new Intl.NumberFormat("en-US", { style: "currency", currency })
      .resolvedOptions().maximumFractionDigits ?? 2
  )
}

/** A cents amount as display text in `currency`. Whole amounts show no decimals. */
export function formatCents(cents: number, currency: string): string {
  const decimals = currencyDecimals(currency)
  const unit = 10 ** decimals
  const digits = cents % unit === 0 ? 0 : decimals
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(cents / unit)
}
