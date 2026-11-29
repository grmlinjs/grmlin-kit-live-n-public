// How strong a new password is (tests/bank.test.ts): 0 to 4 checks, and what's missing.
export function passwordStrength(pw: string) {
  const checks = [
    { ok: pw.length >= 12, hint: '12 characters' },
    { ok: /[A-Z]/.test(pw) && /[a-z]/.test(pw), hint: 'upper and lower case' },
    { ok: /\d/.test(pw), hint: 'a number' },
    { ok: /[^A-Za-z0-9]/.test(pw), hint: 'a symbol' },
  ];
  const score = checks.filter((c) => c.ok).length;
  const missing = checks.filter((c) => !c.ok).map((c) => c.hint);
  return {
    score,
    label: score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong',
    hint: missing.length ? `Add ${missing.join(', ')}` : 'Strong password',
    // Accepted: 12+ characters and at least three of the four checks.
    ok: checks[0]!.ok && score >= 3,
  };
}
