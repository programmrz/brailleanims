/**
 * Braille dot layout per character (2 cols x 4 rows):
 *
 *   Col 0  Col 1
 *   -----  -----
 *   dot1   dot4    row 0
 *   dot2   dot5    row 1
 *   dot3   dot6    row 2
 *   dot7   dot8    row 3
 *
 * Unicode offset from U+2800:
 */
const DOT_MAP: number[][] = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
];

export function makeGrid(rows: number, cols: number): boolean[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}

export function gridToBraille(grid: boolean[][]): string {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const charRows = Math.ceil(rows / 4);
  const charCols = Math.ceil(cols / 2);

  const lines: string[] = [];
  for (let cr = 0; cr < charRows; cr++) {
    let line = '';
    for (let cc = 0; cc < charCols; cc++) {
      let code = 0x2800;
      for (let dy = 0; dy < 4; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const y = cr * 4 + dy;
          const x = cc * 2 + dx;
          if (y < rows && x < cols && grid[y][x]) {
            code += DOT_MAP[dy][dx];
          }
        }
      }
      line += String.fromCharCode(code);
    }
    lines.push(line);
  }
  return lines.join('\n');
}

export function generateFrames(
  dotRows: number,
  dotCols: number,
  frameCount: number,
  getDots: (frame: number) => [number, number][]
): string[] {
  const frames: string[] = [];
  for (let f = 0; f < frameCount; f++) {
    const grid = makeGrid(dotRows, dotCols);
    for (const [y, x] of getDots(f)) {
      if (y >= 0 && y < dotRows && x >= 0 && x < dotCols) {
        grid[y][x] = true;
      }
    }
    frames.push(gridToBraille(grid));
  }
  return frames;
}

/** Convert a Minigrid-style Set<"col,row"> to a 6-col x 8-row braille grid */
export function miniGridToFrames(framesSets: Set<string>[]): string[] {
  return framesSets.map((activeCells) => {
    const grid = makeGrid(8, 6);
    for (const key of activeCells) {
      const [col, row] = key.split(',').map(Number);
      const dotY = row * 3;
      const dotX = col * 2;
      grid[dotY][dotX] = true;
      grid[dotY][dotX + 1] = true;
      grid[dotY + 1][dotX] = true;
      grid[dotY + 1][dotX + 1] = true;
    }
    return gridToBraille(grid);
  });
}
