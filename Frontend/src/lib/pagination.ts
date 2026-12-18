/** Page numbers with ellipsis — parity with index.html tbl() pagination */
export function paginationPages(current: number, total: number): number[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const nums: number[] = []
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - current) <= 1) nums.push(i)
  }
  return nums
}