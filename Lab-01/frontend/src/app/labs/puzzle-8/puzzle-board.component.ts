import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDrag, CdkDropList, CdkDragDrop } from '@angular/cdk/drag-drop';

/**
 * The 3x3 board editor. Supports two input modes:
 *  - drag one tile onto another to SWAP the two (not a list reorder —
 *    dragging tile A onto tile H swaps just those two, everything else
 *    stays put)
 *  - click a cell to select it, then press a digit (0-8) to replace that
 *    cell's number immediately — no need to clear it first
 *
 * Drag-and-drop implementation note: this does NOT use one cdkDropList
 * holding all 9 cells. CDK's built-in sorting is one-dimensional (built
 * for a vertical/horizontal list) and gets the wrong index when a drag
 * crosses a row boundary in a grid, which is what caused whole rows to
 * shift instead of just the two dragged cells. Instead, every cell is its
 * own single-item cdkDropList, all connected to each other. CDK then does
 * no sorting/position prediction at all — a drop just reports which list
 * the drag started in and which one it landed on, and onDrop() swaps
 * exactly those two values itself. That's what makes it accurate.
 *
 * A cell turns invalid (red outline) when its value duplicates another
 * cell's. The Solve button upstream is disabled until all 9 values are a
 * valid 0-8 permutation (boardValid), so an in-progress edit disables it
 * automatically.
 */
@Component({
  selector: 'app-puzzle-board',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag],
  template: `
    <div class="board">
      <div
        *ngFor="let cell of cells; let i = index"
        cdkDropList
        [id]="slotId(i)"
        [cdkDropListConnectedTo]="slotIds"
        [cdkDropListDisabled]="disabled"
        class="cell-slot"
        (cdkDropListDropped)="onDrop($event, i)"
      >
        <div
          cdkDrag
          [cdkDragDisabled]="disabled"
          tabindex="0"
          class="cell"
          [class.cell--blank]="cell.value === 0"
          [class.cell--invalid]="!cell.valid"
          [class.cell--selected]="selectedIndex === i && !disabled"
          (click)="selectCell(i)"
          (keydown)="onKeyDown(i, $event)"
        >
          {{ cell.value }}
        </div>
      </div>
    </div>
    <p class="hint">
      Click a tile, then press a number (0–8, 0 = blank) to set it. Drag one tile onto another to swap them.
    </p>
    <p class="hint hint--error" *ngIf="!allValid">
      Board must contain each of 0–8 exactly once.
    </p>
  `,
  styles: [`
    .board {
      display: grid;
      grid-template-columns: repeat(3, 108px);
      grid-template-rows: repeat(3, 108px);
      gap: 10px;
      width: fit-content;
      margin: 0 auto;
    }
    .cell-slot {
      display: flex;
    }
    .cell {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      background: linear-gradient(160deg, var(--lab-surface-2), var(--lab-bg));
      border: 2px solid var(--lab-border);
      border-radius: 12px;
      cursor: grab;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
      font-size: 2rem;
      font-weight: 700;
      color: var(--lab-bfs);
      user-select: none;
      outline: none;
    }
    .cell--blank {
      opacity: 0.4;
      box-shadow: none;
    }
    .cell--selected {
      border-color: var(--lab-astar);
      box-shadow: 0 0 0 3px rgba(244, 114, 182, 0.3);
    }
    .cell--invalid {
      border-color: var(--lab-error);
    }
    .hint {
      margin-top: 10px;
      font-size: 0.8rem;
      color: var(--lab-text-dim);
      text-align: center;
    }
    .hint--error {
      color: var(--lab-error);
    }
  `],
})
export class PuzzleBoardComponent {
  private static nextUid = 0;
  private readonly uid = PuzzleBoardComponent.nextUid++;

  /** Flat 9-length board from the parent, e.g. [1,2,3,4,5,6,7,8,0]. */
  @Input() set board(value: number[]) {
    this.cells = value.map((v) => ({ value: v, valid: true }));
    this.revalidateAll();
  }

  /** When true (e.g. while an animation is playing), the board is read-only. */
  @Input() disabled = false;

  /** Emits the flat board whenever it changes, with validity. */
  @Output() boardChange = new EventEmitter<number[]>();
  @Output() validityChange = new EventEmitter<boolean>();

  cells: { value: number; valid: boolean }[] = [];
  allValid = true;
  selectedIndex: number | null = null;

  slotId(i: number): string {
    return `cell-${this.uid}-${i}`;
  }

  get slotIds(): string[] {
    return this.cells.map((_, i) => this.slotId(i));
  }

  selectCell(i: number) {
    if (this.disabled) return;
    this.selectedIndex = i;
  }

  onKeyDown(i: number, event: KeyboardEvent) {
    if (this.disabled) return;
    // Only a single digit 0-8 does anything — press it and the cell's
    // value is replaced right away, no separate clear step.
    if (/^[0-8]$/.test(event.key)) {
      event.preventDefault();
      this.selectedIndex = i;
      this.cells[i] = { ...this.cells[i], value: Number(event.key) };
      this.revalidateAll();
      this.emit();
    }
  }

  /** targetIndex = the slot this event fired on (where the drop landed). */
  onDrop(event: CdkDragDrop<unknown>, targetIndex: number) {
    if (this.disabled) return;

    const sourceId = event.previousContainer.id;
    const sourceIndex = this.cells.findIndex((_, i) => this.slotId(i) === sourceId);
    if (sourceIndex === -1 || sourceIndex === targetIndex) return;

    const temp = this.cells[sourceIndex];
    this.cells[sourceIndex] = this.cells[targetIndex];
    this.cells[targetIndex] = temp;

    this.selectedIndex = targetIndex;
    this.revalidateAll();
    this.emit();
  }

  private revalidateAll() {
    const counts = new Map<number, number>();
    for (const cell of this.cells) {
      counts.set(cell.value, (counts.get(cell.value) ?? 0) + 1);
    }

    for (const cell of this.cells) {
      cell.valid = cell.value >= 0 && cell.value <= 8 && counts.get(cell.value) === 1;
    }

    this.allValid =
      this.cells.length === 9 &&
      this.cells.every((c) => c.valid) &&
      new Set(this.cells.map((c) => c.value)).size === 9;

    this.validityChange.emit(this.allValid);
  }

  private emit() {
    this.boardChange.emit(this.cells.map((c) => c.value));
  }
}
