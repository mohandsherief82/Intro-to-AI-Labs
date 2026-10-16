/**
 * Mirrors backend/schemas.py by hand. If you change schemas.py, update
 * this file to match — there's no codegen step in this project.
 */

export enum Algorithm {
  BFS = 'bfs',
  DFS = 'dfs',
  IDS = 'ids',
  ASTAR = 'astar',
}

export enum Heuristic {
  MANHATTAN = 'manhattan',
  EUCLIDEAN = 'euclidean',
}

/** Full algorithm names for display — buttons/labels use these, not the enum codes. */
export const ALGORITHM_LABELS: Record<Algorithm, string> = {
  [Algorithm.BFS]: 'Breadth-First Search',
  [Algorithm.DFS]: 'Depth-First Search',
  [Algorithm.IDS]: 'Iterative Deepening Search',
  [Algorithm.ASTAR]: 'A* Search',
};

export const HEURISTIC_LABELS: Record<Heuristic, string> = {
  [Heuristic.MANHATTAN]: 'Manhattan distance',
  [Heuristic.EUCLIDEAN]: 'Euclidean distance',
};

export interface SolveRequest {
  board: number[]; // flat length-9 array, 0 = blank
  algorithm: Algorithm;
  heuristic?: Heuristic; // required when algorithm === ASTAR
}

export interface Stats {
  nodes_expanded: number;
  time_ms: number;
  peak_memory_mb: number;
  final_memory: number;
  path_length: number;
}

/**
 * ASSUMPTION — flag this back to me if it's wrong:
 * your Pydantic field is typed `moves: List[List[List[int]]]` (3 levels of
 * int), even though its `description` talks about "UP/DOWN/LEFT/RIGHT"
 * move tokens. A list of direction strings would be `List[str]`, not
 * triple-nested ints, so I'm treating `moves` as a list of board states —
 * each one a 3x3 grid of rows (`number[][]`), i.e. `moves[0]` is the start
 * board and `moves[moves.length - 1]` is the goal. If you actually meant
 * direction tokens, tell me and I'll change the parsing + animation to
 * derive board states by applying each move instead of reading them
 * directly.
 */
export interface SolveResponse {
  moves: number[][][];
  stats: Stats;
}

export type ResponseMode = 'full' | 'stream';

/** Flattens a 3x3 board (rows) into the flat 9-length form the board editor uses. */
export function flattenBoard(board: number[] | number[][]): number[] {
  return (board as (number | number[])[]).flat() as number[];
}
