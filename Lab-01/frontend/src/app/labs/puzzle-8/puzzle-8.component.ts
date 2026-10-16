import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { LabLayoutComponent } from '../../layout/lab-layout.component';
import { PuzzleBoardComponent } from './puzzle-board.component';
import { PuzzleService } from './puzzle.service';
import { Algorithm, Heuristic, ResponseMode, Stats } from './puzzle.models';

const SOLVED_BOARD = [1, 2, 3, 4, 5, 6, 7, 8, 0];

@Component({
  selector: 'app-puzzle-8',
  standalone: true,
  imports: [CommonModule, FormsModule, LabLayoutComponent, PuzzleBoardComponent],
  templateUrl: './puzzle-8.component.html',
  styleUrl: './puzzle-8.component.css',
})
export class Puzzle8Component {
  readonly Algorithm = Algorithm;
  readonly Heuristic = Heuristic;

  board = [...SOLVED_BOARD];
  boardValid = true;

  heuristic: Heuristic = Heuristic.MANHATTAN;
  responseMode: ResponseMode = 'full';

  solving = false;
  error: string | null = null;
  stats: Stats | null = null;

  /** Path returned by the backend; also used to drive the step-through animation. */
  solutionPath: number[][] = [];
  stepIndex = 0;

  constructor(private puzzleService: PuzzleService) {}

  onBoardChange(board: number[]) {
    this.board = board;
  }

  onValidityChange(valid: boolean) {
    this.boardValid = valid;
  }

  solve(algorithm: Algorithm) {
    if (!this.boardValid || this.solving) return;

    this.solving = true;
    this.error = null;
    this.stats = null;
    this.solutionPath = [];
    this.stepIndex = 0;

    const req = {
      board: this.board,
      algorithm,
      heuristic: algorithm === Algorithm.ASTAR ? this.heuristic : undefined,
    };

    if (this.responseMode === 'full') {
      this.puzzleService.solve(req).subscribe({
        next: (res) => {
          this.solutionPath = res.path;
          this.stats = res.stats;
          this.solving = false;
        },
        error: (err) => {
          this.error = err?.error?.detail ?? 'Something went wrong solving this board.';
          this.solving = false;
        },
      });
    } else {
      const { boards$, stats$ } = this.puzzleService.solveStream(req);
      boards$.subscribe({
        next: (board) => this.solutionPath.push(board),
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

  // Lets the person step through the returned path to see each move.
  showStep(index: number) {
    this.stepIndex = index;
    this.board = this.solutionPath[index];
  }
}
