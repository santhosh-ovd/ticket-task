export function isOneOf<T extends string>(value: unknown, allowedValues: readonly T[]): value is T {
  return typeof value === "string" && allowedValues.includes(value as T);
}

export function assertOneOf<T extends string>(value: unknown, allowedValues: readonly T[], fieldName: string): T {
  if (!isOneOf(value, allowedValues)) {
    throw new Error(`${fieldName} must be one of: ${allowedValues.join(", ")}.`);
  }
  return value;
}

export function assertOptionalOneOf<T extends string>(value: unknown, allowedValues: readonly T[], fieldName: string): T | "" {
  if (value === "") return "";
  return assertOneOf(value, allowedValues, fieldName);
}
