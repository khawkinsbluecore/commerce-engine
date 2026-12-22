export interface Clock { now(): Date; nowIso(): string }
export interface IdGenerator { next(prefix: string): string }
export interface KeyValueStorage { read(key: string): string | null; write(key: string, value: string): void; remove(key: string): void }

/** Demo clock with a controllable offset to simulate reservation/quote expiry. */
export function createDemoClock(): Clock & { advance(minutes: number): void; offsetMinutes(): number } {
  let offsetMs = 0
  return {
    now: () => new Date(Date.now() + offsetMs),
    nowIso: () => new Date(Date.now() + offsetMs).toISOString(),
    advance: (minutes: number) => { offsetMs += minutes * 60_000 },
    offsetMinutes: () => Math.round(offsetMs / 60_000),
  }
}

export function createIdGenerator(seed = 1): IdGenerator {
  let counter = seed
  return {
    next(prefix: string) {
      counter += 1
      const rand = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : counter.toString(36)
      return `${prefix}_${rand}${counter.toString(36)}`
    },
  }
}
