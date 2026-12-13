import { Component, computed, inject, Signal, signal } from '@angular/core';
import {
  createSelectorChildren,
  DEFAULT_SELECTOR_PARTS,
  DEFAULT_SELECTOR_STRUCTOR,
  SelectorParts,
  SelectorStruct,
} from './selector-structure';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { form, FormField } from '@angular/forms/signals';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { SelectorGroup } from './selector-group/selector-group';
import { SelectorOverlay } from './selector-overlay/selector-overlay';
import { MessageSender } from '../../../core/services/message-sender.service';
import { NumberInputDialog } from './number-input-dialog/number-input-dialog';
import { AppSettingsStore } from '../../../core/state/app-settings.store';

@Component({
  imports: [
    SelectorGroup,
    CommonModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatInput,
    FormField,
    SelectorOverlay
],
  selector: 'app-selector-screen',
  styleUrl: './selector.scss',
  templateUrl: './selector.html',
})
export class SelectorScreen {
  private readonly dialog = inject(MatDialog);
  readonly messageSender = inject(MessageSender);
  private readonly appSettings = inject(AppSettingsStore);

  openedSelectorGroup = signal<SelectorStruct|null>(null);
  openedPointerId = signal(0);
  messageDraft = signal('');

  readonly selectorParts = computed<SelectorParts>(() => ({
    ...DEFAULT_SELECTOR_PARTS,
    ...this.appSettings.state().users.reduce<SelectorParts>((parts, user, index) => {
      parts[`user-${index}`] = {
        name: user.displayName,
        value: `<@${user.id}>`,
        ...(user.iconUrl ? { iconUrl: user.iconUrl } : {}),
      };
      return parts;
    }, {}),
  }));
  readonly selectors: Signal<Record<string, SelectorStruct>> = computed(() => {
    const users = this.appSettings.state().users;
    const rowCount = Math.ceil(users.length / 5);
    const rowSpacing = Math.min(10, 70 / Math.max(1, rowCount - 1));
    return {
      ...DEFAULT_SELECTOR_STRUCTOR,
      users: {
        ...DEFAULT_SELECTOR_STRUCTOR['users'],
        children: createSelectorChildren(
          users.map((_, index) => `user-${index}`),
          rowSpacing,
        ),
      },
    };
  });

  selectorForm = form(this.messageDraft);

  openGroup(key: string, event: PointerEvent): void {
    this.openedPointerId.set(event.pointerId);
    this.openedSelectorGroup.set(this.selectors()[key]);
  }

  closeGroup(): void {
    this.openedSelectorGroup.set(null);
  }

  sendMessage(message: string): Promise<boolean> {
    return this.messageSender.send(message);
  }

  async submitText(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const draft = this.messageDraft();
    const message = draft.trim();

    if (!message) {
      return;
    }

    if (await this.sendMessage(message) && this.messageDraft() === draft) {
      this.messageDraft.set('');
    }
  }

  openNumberDialog(): void {
    this.dialog.open(NumberInputDialog);
  }
}
