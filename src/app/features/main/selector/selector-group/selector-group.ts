import { Component, computed, input, output } from '@angular/core';
import { DEFAULT_SELECTOR_GROUPS } from '../selector-structure';
import { MatIconButton } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  imports: [MatIconModule, MatIconButton],
  selector: 'app-selector-group',
  styleUrl: './selector-group.scss',
  templateUrl: './selector-group.html'
})
export class SelectorGroup {
  protected readonly selectorGroups = computed(() => DEFAULT_SELECTOR_GROUPS)
  
  readonly key = input.required<string>();

  readonly display = computed(() => this.selectorGroups()[this.key()])

  pointerDown = output<PointerEvent>();

  touch(event: PointerEvent): void {
    this.pointerDown.emit(event);
  }
}
