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

export interface SolveRequest {
  board: number[]; // flat length-9 array, 0 = blank
  algorithm: Algorithm;
  heuristic?: Heuristic; // required when algorithm === ASTAR
}

export interface Stats {
  nodes_expanded: number;
  time_ms: number;
  path_length: number;
}

export interface SolveResponse {
  path: number[][]; // path[0] = initial board, path[path.length-1] = goal
  stats: Stats;
}

export type ResponseMode = 'full' | 'stream';
