export interface AccentValidationResult {
  valid: boolean
  foreground: "#000000" | "#ffffff"
  errors: string[]
}

const HEX_PATTERN = /^#?([0-9a-f]{6})$/i

export function normalizeHex(value: string): string | null {
  const match = value.trim().match(HEX_PATTERN)

  return match ? `#${match[1].toLowerCase()}` : null
}

export function isHexColor(value: string): boolean {
  return normalizeHex(value) !== null
}

function parseHex(value: string): [number, number, number] | null {
  const normalized = normalizeHex(value)

  if (!normalized) {
    return null
  }

  return [
    Number.parseInt(normalized.slice(1, 3), 16),
    Number.parseInt(normalized.slice(3, 5), 16),
    Number.parseInt(normalized.slice(5, 7), 16),
  ]
}

function linearize(channel: number): number {
  const value = channel / 255

  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

export function getRelativeLuminance(hex: string): number {
  const rgb = parseHex(hex)

  if (!rgb) {
    throw new Error(`Invalid hex color: ${hex}`)
  }

  const [red, green, blue] = rgb.map(linearize)

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function getContrastRatio(a: string, b: string): number {
  const first = getRelativeLuminance(a)
  const second = getRelativeLuminance(b)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)

  return (lighter + 0.05) / (darker + 0.05)
}

export function getReadableForeground(hex: string): "#000000" | "#ffffff" {
  const black = getContrastRatio(hex, "#000000")
  const white = getContrastRatio(hex, "#ffffff")

  return black >= white ? "#000000" : "#ffffff"
}

export function validateCustomAccent(hex: string): AccentValidationResult {
  const normalized = normalizeHex(hex)

  if (!normalized) {
    return {
      valid: false,
      foreground: "#ffffff",
      errors: ["Use a 6-digit HEX value, for example #2563eb."],
    }
  }

  const foreground = getReadableForeground(normalized)
  const errors: string[] = []

  if (getContrastRatio(foreground, normalized) < 4.5) {
    errors.push("Text on this accent does not reach 4.5:1 contrast.")
  }

  if (getContrastRatio(normalized, "#ffffff") < 3) {
    errors.push("This accent is too light for a light background.")
  }

  if (getContrastRatio(normalized, "#0a0a0a") < 3) {
    errors.push("This accent is too dark for a dark background.")
  }

  return {
    valid: errors.length === 0,
    foreground,
    errors,
  }
}
