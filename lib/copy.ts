export const copy = {
  tagline: 'Every city is an open-air museum.',
  introduction: 'Discover the architecture, stories and spaces that shape the world around you.',
  navigation: { discover: 'Discover', map: 'Map', passport: 'My Passport' },
}

export function english(value: unknown): string {
  if (value && typeof value === 'object' && 'en' in value && typeof value.en === 'string') return value.en
  return ''
}
