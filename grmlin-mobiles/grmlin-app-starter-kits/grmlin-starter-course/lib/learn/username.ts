/** Why a username can't be used, or null when it's fine (tests/learn.test.ts). */
export function usernameProblem(u: string) {
  const v = u.replace(/^@/, '');
  if (v.length < 3) return 'At least 3 characters.';
  if (v.length > 20) return 'At most 20 characters.';
  if (!/^[a-z0-9_.]+$/i.test(v)) return 'Letters, numbers, dots and underscores only.';
  return null;
}
