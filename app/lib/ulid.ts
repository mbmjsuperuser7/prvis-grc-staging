/**
 * Simple ULID generator (sortable unique IDs)
 * Format: 01ARZ3NDEKTSV4RRFFQ69G5FAV
 */
export function generateULID(): string {
  const ENCODING = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
  const now = Date.now()
  let id = ''

  // Time component (10 chars)
  let t = now
  for (let i = 9; i >= 0; i--) {
    id = ENCODING[t % 32] + id
    t = Math.floor(t / 32)
  }

  // Random component (16 chars)
  for (let i = 0; i < 16; i++) {
    id += ENCODING[Math.floor(Math.random() * 32)]
  }

  return id
}
