export const PASSWORD_RULES = [
  ['len', 'At least 8 characters', (p: string) => p.length >= 8],
  ['low', 'At least one small letter (a–z)', (p: string) => /[a-z]/.test(p)],
  ['up', 'At least one capital letter (A–Z)', (p: string) => /[A-Z]/.test(p)],
  ['num', 'At least one number (0–9)', (p: string) => /[0-9]/.test(p)],
] as const

export function passwordMeetsRules(password: string): boolean {
  return PASSWORD_RULES.every(([, , test]) => test(password))
}