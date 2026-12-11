export class DomainError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export function assertFound<T>(value: T | null | undefined, message: string): T {
  if (value == null) {
    throw new DomainError(404, message);
  }
  return value;
}
