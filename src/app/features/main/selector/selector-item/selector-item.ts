import { Component, computed, input } from '@angular/core';
import { DEFAULT_SELECTOR_PARTS, SelectorParts } from '../selector-structure';
import { CommonModule } from '@angular/common';

@Component({
  imports: [CommonModule],
  selector: 'app-selector-item',
  styleUrl: './selector-item.scss',
  templateUrl: './selector-item.html',
})
export class SelectorItem {
  readonly selectorParts = input<SelectorParts>(DEFAULT_SELECTOR_PARTS);
  readonly key = input.required<string>();

  readonly display = computed(() => this.selectorParts()[this.key()])
}
