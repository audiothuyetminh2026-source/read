/** Canonical internal length unit: millimetres. */
export type Millimetres = number;

export function metresToMillimetres(value: number): Millimetres {
  assertFiniteNonNegative(value, "metres");
  return value * 1000;
}

export function millimetresToMetres(value: Millimetres): number {
  assertFiniteNonNegative(value, "millimetres");
  return value / 1000;
}

export function assertFinitePositive(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a finite number greater than zero`);
  }
}

export function assertFiniteNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${label} must be a finite number greater than or equal to zero`);
  }
}
