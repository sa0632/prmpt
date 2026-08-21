/**
 * Scattered gallery grid layout.
 *
 * For each row `r`, a primary image is placed at column `a`, and every
 * third row a second image is placed at column `b` (offset from `a`).
 * Returns rows of column indices, where each cell holds the image index
 * to render there, or -1 for an empty spacer cell.
 */
export function buildLayout(count: number, cols: number): number[][] {
  const rows: number[][] = [];
  let placed = 0;
  let r = 0;

  while (placed < count) {
    const row = new Array(cols).fill(-1);
    const a = (r * 2 + (r % 2)) % cols;

    row[a] = placed;
    placed++;

    if (placed < count && r % 3 === 0) {
      let b = (a + 2) % cols;
      if (b === a) b = (a + 1) % cols;
      if (row[b] === -1) {
        row[b] = placed;
        placed++;
      }
    }

    rows.push(row);
    r++;

    // safety valve in case cols === 0 or something degenerate
    if (r > count * 4 + 10) break;
  }

  return rows;
}
