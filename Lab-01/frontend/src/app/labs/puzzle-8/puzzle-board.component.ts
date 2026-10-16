import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDrag, CdkDropList, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

/**
 * The 3x3 board editor. Supports two input modes at once:
 *  - drag a cell onto another cell to swap their positions (CDK drag-drop)
 *  - click a cell's number and type a new value directly
 *
 * Manual typing is validated on every keystroke: a cell turns invalid
 * (red outline) if the value isn't 0-8 or duplicates a value already
 * placed elsewhere on the board. The parent is only told the board is
 * valid once the full 0-8 set, no duplicates, is in place.
 */
@Component({
  selector: 'app-puzzle-board',
  standalone: true,
  imports: [CommonModule, FormsModule, CdkDropList, CdkDrag],
  template: `
    <div cdkDropList class="board" [cdkDropListData]="cells" (cdkDropListDropped)="onDrop($event)">
      <div
        *ngFor="let cell of cells; let i = index"
        cdkDrag
        class="cell"
        [class.cell--blank]="cell.value === 0"
      >
        <input
          class="lab-input cell-input"
          [class.lab-input--invalid]="!cell.valid"
          type="text"
          inputmode="numeric"
          maxlength="1"
          [ngModel]="cell.display"
          [disabled]="disabled"
          (ngModelChange)="onTyped(i, $event)"
        />
      </div>
    </div>
    <p class="hint" *ngIf="!allValid">
      Board must contain each of 0–8 exactly once (0 = blank).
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
    .cell {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(160deg, var(--lab-surface-2), var(--lab-bg));
      border: 1px solid var(--lab-border);
      border-radius: 12px;
      cursor: grab;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
    }
    .cell--blank {
      opacity: 0.4;
      box-shadow: none;
    }
    .cell-input {
      width: 100%;
      height: 100%;
      font-size: 2rem;
      font-weight: 700;
      border: none;
      border-radius: 12px;
      background: transparent;
      color: var(--lab-bfs);
    }
    .hint {
      margin-top: 10px;
      font-size: 0.85rem;
      color: var(--lab-error);
      text-align: center;
    }
  `],
})
export class PuzzleBoardComponent {
  /** Flat 9-length board from the parent, e.g. [1,2,3,4,5,6,7,8,0]. */
  @Input() set board(value: number[]) {
    this.cells = value.map((v) => ({ value: v, display: String(v) === '0' ? '0' : String(v), valid: true }));
    this.revalidateAll();
  }

  /** When true (e.g. while an animation is playing), the board is read-only. */
  @Input() disabled = false;

  /** Emits the flat board whenever it changes, with validity. */
  @Output() boardChange = new EventEmitter<number[]>();
  @Output() validityChange = new EventEmitter<boolean>();

  cells: { value: number; display: string; valid: boolean }[] = [];
  allValid = true;

  onDrop(event: CdkDragDrop<typeof this.cells>) {
    if (this.disabled) return;
    moveItemInArray(this.cells, event.previousIndex, event.currentIndex);
    this.emit();
  }

  onTyped(index: number, raw: string) {
    const cleaned = raw.replace(/[^0-8]/g, '').slice(0, 1);
    const numeric = cleaned === '' ? NaN : Number(cleaned);

    this.cells[index] = {
      ...this.cells[index],
      display: cleaned,
      value: Number.isNaN(numeric) ? -1 : numeric,
    };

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
