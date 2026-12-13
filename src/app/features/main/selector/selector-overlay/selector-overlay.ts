import { Component, input, output } from '@angular/core';
import { DEFAULT_SELECTOR_PARTS, SelectorParts, SelectorStruct } from '../selector-structure';
import { CommonModule } from '@angular/common';
import { SelectorItem } from '../selector-item/selector-item';

@Component({
  imports: [CommonModule, SelectorItem],
  selector: 'app-selector-overlay',
  styleUrl: './selector-overlay.scss',
  templateUrl: './selector-overlay.html',
  host: {
    '(window:pointerup)': 'release($event)',
    '(window:pointercancel)': 'cancel($event)'
  }
})
export class SelectorOverlay {
  groupData = input.required<SelectorStruct>();
  pointerId = input.required<number>();
  selectorParts = input<SelectorParts>(DEFAULT_SELECTOR_PARTS);
  pointerLeave = output<void>();
  selection = output<string>();

  release(event: PointerEvent): void {
    if (event.pointerId !== this.pointerId()) {
      return;
    }

    const selector = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>('[data-selector-key]');
    const key = selector?.dataset['selectorKey'];
    const value = key ? this.selectorParts()[key]?.value : undefined;

    if (value) {
      this.selection.emit(value);
    }

    this.pointerLeave.emit();
  }

  cancel(event: PointerEvent): void {
    if (event.pointerId === this.pointerId()) {
      this.pointerLeave.emit();
    }
  }
}
