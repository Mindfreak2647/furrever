const EMERGENCY_PATTERNS: RegExp[] = [
  /(not|trouble|difficulty|can['’]?t|cannot|struggling).{0,10}breath/i,
  /seizure|collapsed|unconscious/i,
  /(not|can['’]?t|cannot|unable|straining).{0,10}(pee|urin)/i,
  /chocolate|grape|raisin|xylitol|onion|garlic|lily|lilies|poison/i,
  /bleed|blood/i,
]

export function isEmergency(message: string): boolean {
  return EMERGENCY_PATTERNS.some((pattern) => pattern.test(message))
}