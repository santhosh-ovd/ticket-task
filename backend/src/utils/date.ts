export function getCurrentUtcIso(): string {
  return new Date().toISOString();
}

export function toIsoUtc(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
}
