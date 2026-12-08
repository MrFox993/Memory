/**
 * Returns a shuffled copy of the provided items.
 *
 * @param items - Items that should be shuffled.
 * @returns New array with the same items in randomized order.
 */
export function shuffleCards<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
