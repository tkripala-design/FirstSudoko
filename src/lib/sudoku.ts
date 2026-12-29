import type { DifficultyPreset, SymmetryMode } from '../types/sudoku';

export const MAX_MISTAKES = 3;

export const BUILT_IN_DIFFICULTIES: DifficultyPreset[] = [
  {
    id: 'easy',
    name: 'Easy',
    clues: 38,
    symmetry: 'rotational',
    description: 'Relaxed pace with generous starting numbers.',
  },
  {
    id: 'medium',
    name: 'Medium',
    clues: 31,
    symmetry: 'rotational',
    description: 'Balanced deduction for daily focus.',
  },
  {
    id: 'hard',
    name: 'Hard',
    clues: 26,
    symmetry: 'rotational',
    description: 'Requires candidate notes and pair scanning.',
  },
  {
    id: 'expert',
    name: 'Expert',
    clues: 22,
    symmetry: 'free',
    description: 'Sparse grid demanding deep logical chains.',
  },
];

// Precompute row, col, box indices and peers for every cell 0..80
const ROW_OF: number[] = [];
const COL_OF: number[] = [];
const BOX_OF: number[] = [];
const PEERS: number[][] = [];

for (let i = 0; i < 81; i++) {
  const r = Math.floor(i / 9);
  const c = i % 9;
  const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  ROW_OF.push(r);
  COL_OF.push(c);
  BOX_OF.push(b);
}

for (let i = 0; i < 81; i++) {
  const peerSet = new Set<number>();
  const r = ROW_OF[i];
  const c = COL_OF[i];
  const b = BOX_OF[i];
  for (let j = 0; j < 81; j++) {
    if (j === i) continue;
    if (ROW_OF[j] === r || COL_OF[j] === c || BOX_OF[j] === b) {
      peerSet.add(j);
    }
  }
  PEERS.push(Array.from(peerSet));
}

export function getRow(index: number): number {
  return ROW_OF[index];
}

export function getCol(index: number): number {
  return COL_OF[index];
}

export function getBox(index: number): number {
  return BOX_OF[index];
}

export function getPeers(index: number): number[] {
  return PEERS[index];
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const ALL_DIGITS_MASK = 0b1111111110; // bits 1..9

function popcount(mask: number): number {
  let count = 0;
  let m = mask;
  while (m) {
    m &= m - 1;
    count++;
  }
  return count;
}

/**
 * Generates a complete valid 9x9 solved Sudoku grid using randomized bitmask backtracking.
 */
function generateSolvedGrid(): number[] {
  const grid = new Array<number>(81).fill(0);
  const rowMask = new Array<number>(9).fill(0);
  const colMask = new Array<number>(9).fill(0);
  const boxMask = new Array<number>(9).fill(0);

  function fill(cellIdx: number): boolean {
    if (cellIdx === 81) return true;
    const r = ROW_OF[cellIdx];
    const c = COL_OF[cellIdx];
    const b = BOX_OF[cellIdx];
    const used = rowMask[r] | colMask[c] | boxMask[b];
    const avail = ALL_DIGITS_MASK & ~used;
    if (avail === 0) return false;

    const candidates: number[] = [];
    for (let d = 1; d <= 9; d++) {
      if (avail & (1 << d)) candidates.push(d);
    }
    const order = shuffle(candidates);

    for (const d of order) {
      const bit = 1 << d;
      grid[cellIdx] = d;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
      if (fill(cellIdx + 1)) return true;
      grid[cellIdx] = 0;
      rowMask[r] &= ~bit;
      colMask[c] &= ~bit;
      boxMask[b] &= ~bit;
    }
    return false;
  }

  fill(0);
  return grid;
}

/**
 * Counts valid solutions of a puzzle up to `limit` (typically 2 to check uniqueness).
 * Uses bitmasks + Minimum Remaining Values (MRV) heuristic for sub-millisecond performance.
 */
export function countSolutions(board: number[], limit = 2): number {
  const grid = [...board];
  const rowMask = new Array<number>(9).fill(0);
  const colMask = new Array<number>(9).fill(0);
  const boxMask = new Array<number>(9).fill(0);
  const empties: number[] = [];

  for (let i = 0; i < 81; i++) {
    const val = grid[i];
    if (val === 0) {
      empties.push(i);
    } else {
      const bit = 1 << val;
      const r = ROW_OF[i];
      const c = COL_OF[i];
      const b = BOX_OF[i];
      if ((rowMask[r] | colMask[c] | boxMask[b]) & bit) {
        return 0;
      }
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
    }
  }

  let solutions = 0;
  let nodesVisited = 0;
  const MAX_NODES = 12000;

  function search(remaining: number): void {
    if (solutions >= limit || nodesVisited > MAX_NODES) return;
    if (remaining === 0) {
      solutions++;
      return;
    }

    nodesVisited++;

    // Pick empty cell with fewest candidates (MRV)
    let bestIdx = -1;
    let bestMask = 0;
    let bestCount = 10;

    for (let k = 0; k < empties.length; k++) {
      const idx = empties[k];
      if (grid[idx] !== 0) continue;
      const used = rowMask[ROW_OF[idx]] | colMask[COL_OF[idx]] | boxMask[BOX_OF[idx]];
      const avail = ALL_DIGITS_MASK & ~used;
      const cnt = popcount(avail);
      if (cnt === 0) return; // dead end
      if (cnt < bestCount) {
        bestCount = cnt;
        bestIdx = idx;
        bestMask = avail;
        if (cnt === 1) break;
      }
    }

    if (bestIdx === -1) return;

    const r = ROW_OF[bestIdx];
    const c = COL_OF[bestIdx];
    const b = BOX_OF[bestIdx];

    for (let d = 1; d <= 9; d++) {
      const bit = 1 << d;
      if (!(bestMask & bit)) continue;
      grid[bestIdx] = d;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
      search(remaining - 1);
      grid[bestIdx] = 0;
      rowMask[r] &= ~bit;
      colMask[c] &= ~bit;
      boxMask[b] &= ~bit;
      if (solutions >= limit) return;
    }
  }

  search(empties.length);
  return solutions;
}

export interface GeneratedPuzzle {
  givens: number[];
  solution: number[];
  actualClues: number;
}

/**
 * Generates a uniquely solvable Sudoku puzzle targeting the requested number of clues (18-45).
 */
export function generatePuzzle(
  targetClues: number,
  symmetry: SymmetryMode = 'rotational'
): GeneratedPuzzle {
  const clampedClues = Math.max(18, Math.min(45, Math.round(targetClues)));
  const startTime = performance.now();
  const TIME_BUDGET_MS = 140;

  let bestGivens: number[] = [];
  let bestSolution: number[] = [];
  let bestClueCount = 81;

  // Up to 4 attempts if extreme clue targets (e.g., 18-21) don't quite reach target on first pass
  const maxAttempts = clampedClues <= 23 ? 4 : 2;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (attempt > 0 && performance.now() - startTime > TIME_BUDGET_MS) break;

    const solution = generateSolvedGrid();
    const givens = [...solution];
    let currentClues = 81;

    if (symmetry === 'rotational') {
      // Build 180-degree symmetric pairs (0..40)
      const pairIndices = shuffle(Array.from({ length: 41 }, (_, i) => i));
      for (const idx of pairIndices) {
        if (currentClues <= clampedClues) break;
        if (performance.now() - startTime > TIME_BUDGET_MS && attempt > 0) break;

        const mirror = 80 - idx;
        if (idx === mirror) {
          // Center cell (40)
          const saved = givens[idx];
          givens[idx] = 0;
          if (countSolutions(givens, 2) === 1) {
            currentClues -= 1;
          } else {
            givens[idx] = saved;
          }
        } else {
          // Skip removing a pair if it would overshoot by 1 (we can trim center or break cleanly)
          if (currentClues - 2 < clampedClues) continue;
          const savedA = givens[idx];
          const savedB = givens[mirror];
          givens[idx] = 0;
          givens[mirror] = 0;
          if (countSolutions(givens, 2) === 1) {
            currentClues -= 2;
          } else {
            givens[idx] = savedA;
            givens[mirror] = savedB;
          }
        }
      }
    }

    // If still above target clues (e.g. free symmetry, odd target, or rotational couldn't dig deeper), dig single cells
    if (currentClues > clampedClues) {
      const remainingFilled = shuffle(
        givens.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i !== -1)
      );
      for (const idx of remainingFilled) {
        if (currentClues <= clampedClues) break;
        if (performance.now() - startTime > TIME_BUDGET_MS && currentClues <= clampedClues + 3) {
          break;
        }
        const saved = givens[idx];
        givens[idx] = 0;
        if (countSolutions(givens, 2) === 1) {
          currentClues -= 1;
        } else {
          givens[idx] = saved;
        }
      }
    }

    if (currentClues < bestClueCount) {
      bestClueCount = currentClues;
      bestGivens = givens;
      bestSolution = solution;
    }

    if (bestClueCount <= clampedClues) break;
  }

  return {
    givens: bestGivens,
    solution: bestSolution,
    actualClues: bestClueCount,
  };
}

/**
 * Returns indices of peer cells that conflict with the current value at `index`.
 */
export function getConflictingIndices(values: number[], index: number): number[] {
  const val = values[index];
  if (val === 0) return [];
  return PEERS[index].filter((peerIdx) => values[peerIdx] === val);
}

/**
 * Returns remaining count (0..9) for each digit 1..9 relative to the solution.
 */
export function getRemainingDigitCounts(values: number[], solution: number[]): Record<number, number> {
  const counts: Record<number, number> = {
    1: 9, 2: 9, 3: 9, 4: 9, 5: 9, 6: 9, 7: 9, 8: 9, 9: 9,
  };
  for (let i = 0; i < 81; i++) {
    const val = values[i];
    if (val >= 1 && val <= 9 && val === solution[i]) {
      counts[val] = Math.max(0, counts[val] - 1);
    }
  }
  return counts;
}

/**
 * Checks if every cell matches the unique solution.
 */
export function isBoardComplete(values: number[], solution: number[]): boolean {
  for (let i = 0; i < 81; i++) {
    if (values[i] !== solution[i]) return false;
  }
  return true;
}

/**
 * Returns a helpful hint: prefers the currently selected empty/incorrect cell,
 * otherwise chooses the empty cell with the fewest valid candidates (naked single first).
 */
export function pickHintCell(
  values: number[],
  solution: number[],
  selectedIndex: number | null
): { index: number; value: number; reason: string } | null {
  if (
    selectedIndex !== null &&
    values[selectedIndex] !== solution[selectedIndex]
  ) {
    return {
      index: selectedIndex,
      value: solution[selectedIndex],
      reason: `Revealed row ${ROW_OF[selectedIndex] + 1}, column ${COL_OF[selectedIndex] + 1}.`,
    };
  }

  let bestIdx = -1;
  let bestCandidateCount = 10;

  for (let i = 0; i < 81; i++) {
    if (values[i] === solution[i]) continue;
    const used = new Set<number>();
    for (const p of PEERS[i]) {
      if (values[p] !== 0 && values[p] === solution[p]) {
        used.add(values[p]);
      }
    }
    const count = 9 - used.size;
    if (count < bestCandidateCount) {
      bestCandidateCount = count;
      bestIdx = i;
      if (count === 1) break;
    }
  }

  if (bestIdx === -1) return null;

  return {
    index: bestIdx,
    value: solution[bestIdx],
    reason:
      bestCandidateCount === 1
        ? `Only valid digit for row ${ROW_OF[bestIdx] + 1}, column ${COL_OF[bestIdx] + 1}.`
        : `Suggested placement at row ${ROW_OF[bestIdx] + 1}, column ${COL_OF[bestIdx] + 1}.`,
  };
}

/**
 * Computes candidate digits that are currently legal for a given empty cell based on placed values.
 */
export function getLegalCandidates(values: number[], index: number): number[] {
  if (values[index] !== 0) return [];
  const used = new Set<number>();
  for (const p of PEERS[index]) {
    if (values[p] !== 0) used.add(values[p]);
  }
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if (!used.has(d)) out.push(d);
  }
  return out;
}
