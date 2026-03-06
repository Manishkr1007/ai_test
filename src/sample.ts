/**
 * Sample module used for demo and for AI-generated tests.
 */
export function add(a: number, b: number): number {
  return a + b;
}

export function greet(name: string): string {
  if (!name?.trim()) {
    throw new Error("Name is required");
  }
  return `Hello, ${name.trim()}!`;
}
