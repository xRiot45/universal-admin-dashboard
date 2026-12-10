export function getMockIpAddress(actorId: string): string {
  let hash = 0

  for (const character of actorId) {
    hash = (hash * 31 + character.charCodeAt(0)) % 65_536
  }

  return `10.0.${(hash >> 8) & 255}.${hash & 255}`
}
