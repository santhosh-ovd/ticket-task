const POSITIVE_INTEGER_REGEX = /^[1-9]\d*$/;

export function isPlainObject(
  value: unknown
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isOneOf<const T extends readonly string[]>(
  value: unknown,
  allowedValues: T
): value is T[number] {
  return (
    typeof value === "string" &&
    (allowedValues as readonly string[]).includes(value)
  );
}

export function assertOneOf<const T extends readonly string[]>(
  value: unknown,
  allowedValues: T,
  fieldName: string,
  createError?: (message: string) => Error
): T[number] {
  if (!isOneOf(value, allowedValues)) {
    const message = `${fieldName} must be one of: ${allowedValues.join(", ")}.`;
    throw createError ? createError(message) : new Error(message);
  }
  return value;
}

export function parsePositiveIntegerString(value: unknown): number | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (!POSITIVE_INTEGER_REGEX.test(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function isPositiveSafeInteger(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    Number.isSafeInteger(value) &&
    value >= 1
  );
}

export function getUnknownKeys(
  record: Record<string, unknown>,
  allowedKeys: readonly string[]
): string[] {
  const allowedSet = new Set(allowedKeys);
  return Object.keys(record).filter((key) => !allowedSet.has(key));
}
