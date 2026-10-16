import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { LabLayoutComponent } from '../../layout/lab-layout.component';
import { PuzzleBoardComponent } from './puzzle-board.component';
import { PuzzleService } from './puzzle.service';
import {
  ALGORITHM_LABELS,
  Algorithm,
  HEURISTIC_LABELS,
  Heuristic,
  ResponseMode,
  Stats,
  flattenBoard,
} from './puzzle.models';

const SOLVED_BOARD = [1, 2, 3, 4, 5, 6, 7, 8, 0];
const ANIMATION_STEP_MS = 350;

@Component({
  selector: 'app-puzzle-8',
  standalone: true,
  imports: [CommonModule, FormsModule, LabLayoutComponent, PuzzleBoardComponent],
  templateUrl: './puzzle-8.component.html',
  styleUrl: './puzzle-8.component.css',
})
export class Puzzle8Component implements OnDestroy {
  readonly Algorithm = Algorithm;
  readonly Heuristic = Heuristic;
  readonly algorithms = Object.values(Algorithm);
  readonly algorithmLabels = ALGORITHM_LABELS;
  readonly heuristicOptions = Object.values(Heuristic).map((value) => ({
    value,
    label: HEURISTIC_LABELS[value],
  }));

  board = [...SOLVED_BOARD];
  boardValid = true;

  /** Which algorithm is picked in the choice menu; the heuristic dropdown
   *  only shows once this is ASTAR. */
  selectedAlgorithm: Algorithm | null = null;
  heuristic: Heuristic = Heuristic.MANHATTAN;
  responseMode: ResponseMode = 'full';

  solving = false;
  animating = false;
  error: string | null = null;
  stats: Stats | null = null;

  /** Every board state returned by the backend, flattened to length-9 arrays. */
  solutionBoards: number[][] = [];
  private animationTimer: ReturnType<typeof setInterval> | null = null;

  constructor(private puzzleService: PuzzleService) {}

  ngOnDestroy() {
    this.stopAnimation();
  }

  onBoardChange(board: number[]) {
    this.board = board;
  }

  onValidityChange(valid: boolean) {
    this.boardValid = valid;
  }

  selectAlgorithm(algorithm: Algorithm) {
    if (this.solving || this.animating) return;
    this.selectedAlgorithm = algorithm;
  }

  get canSolve(): boolean {
    return this.boardValid && !!this.selectedAlgorithm && !this.solving && !this.animating;
  }

  solve() {
    if (!this.canSolve || !this.selectedAlgorithm) return;

    const algorithm = this.selectedAlgorithm;
    this.stopAnimation();
    this.solving = true;
    this.error = null;
    this.stats = null;
    this.solutionBoards = [];

    const req = {
      board: this.board,
      algorithm,
      heuristic: algorithm === Algorithm.ASTAR ? this.heuristic : undefined,
    };

    if (this.responseMode === 'full') {
      this.puzzleService.solve(req).subscribe({
        next: (res) => {
          this.solutionBoards = res.moves.map(flattenBoard);
          this.stats = res.stats;
          this.solving = false;
          this.playAnimation();
        },
        error: (err) => {
          this.error = err?.error?.detail ?? 'Something went wrong solving this board.';
          this.solving = false;
        },
      });
    } else {
      // Streamed boards already arrive one at a time — each one is shown
      // the moment it lands, so there's no separate animation pass needed.
      const { boards$, stats$ } = this.puzzleService.solveStream(req);
      boards$.subscribe({
        next: (board) => {
          const flat = flattenBoard(board);
          this.solutionBoards.push(flat);
          this.board = flat;
        },
        error: (err) => {
          this.error = err?.message ?? 'Streaming connection failed.';
          this.solving = false;
        },
      });
      stats$.subscribe({
        next: (stats) => (this.stats = stats),
        complete: () => (this.solving = false),
      });
    }
  }

  replay() {
    if (this.solutionBoards.length) {
      this.playAnimation();
    }
  }

  private playAnimation() {
    this.stopAnimation();
    if (!this.solutionBoards.length) return;

    this.animating = true;
    let i = 0;
    this.board = this.solutionBoards[0];

    this.animationTimer = setInterval(() => {
      i++;
      if (i >= this.solutionBoards.length) {
        this.stopAnimation();
        return;
      }
      this.board = this.solutionBoards[i];
    }, ANIMATION_STEP_MS);
  }

  private stopAnimation() {
    if (this.animationTimer !== null) {
      clearInterval(this.animationTimer);
      this.animationTimer = null;
    }
    this.animating = false;
  }
}
