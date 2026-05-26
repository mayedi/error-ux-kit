export function countBy<T extends string>(
  items: T[],
  keys: readonly T[],
): Record<T, number> {
  const result = Object.fromEntries(keys.map((k) => [k, 0])) as Record<T, number>
  for (const item of items) {
    if (Object.prototype.hasOwnProperty.call(result, item)) {
      result[item]++
    }
  }
  return result
}
