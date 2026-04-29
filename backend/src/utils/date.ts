export function toTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return String(value);
}
