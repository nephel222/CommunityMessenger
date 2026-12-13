import { Component } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormField, form } from '@angular/forms/signals';
import { inject, signal } from '@angular/core';
import {
  AppSettingsStore,
  isDiscordWebhookUrl,
  MentionUser,
  parseAppSettingsJson,
} from '../../../core/state/app-settings.store';
import { MatIcon } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';

interface SettingsFormModel {
  webhookUrl: string;
  users: MentionUser[];
}

@Component({
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInput,
    FormField,
    MatIcon,
    MatDividerModule,
    MatExpansionModule,
  ],
  selector: 'app-settings-dialog',
  styleUrl: './settings-dialog.scss',
  templateUrl: './settings-dialog.html',
})
export class SettingsDialog {
  private readonly dialogRef = inject(MatDialogRef<SettingsDialog>);
  private readonly appSettings = inject(AppSettingsStore);

  protected readonly error = signal('');
  protected readonly settingsJson = signal('');
  protected readonly jsonError = signal('');
  protected readonly persistenceError = this.appSettings.persistenceError;
  protected readonly initializationError = this.appSettings.initializationError;
  protected readonly formModel = signal<SettingsFormModel>({
    webhookUrl: this.appSettings.state().webhookUrl ?? '',
    users: this.appSettings.state().users.map((user) => ({ ...user })),
  });
  protected readonly settingsForm = form(this.formModel);

  protected save(event: SubmitEvent): void {
    event.preventDefault();
    const webhookUrl = this.formModel().webhookUrl.trim();
    if (webhookUrl !== '' && !isDiscordWebhookUrl(webhookUrl)) {
      this.error.set('有効なDiscord Webhook URLを入力してください。');
      return;
    }

    try {
      this.error.set('');
      this.appSettings.updateSettings({
        webhookUrl: webhookUrl || null,
        users: this.formModel().users,
      });
      this.dialogRef.close(true);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : '設定を保存できませんでした。');
    }
  }

  protected updateUser(index: number, field: keyof MentionUser, event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    this.formModel.update((form) => ({
      ...form,
      users: form.users.map((user, userIndex) =>
        userIndex === index ? { ...user, [field]: target.value } : user,
      ),
    }));
  }

  protected importSettingsJson(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLTextAreaElement)) {
      return;
    }

    this.settingsJson.set(target.value);
    try {
      const settings = parseAppSettingsJson(target.value);
      this.formModel.set({
        webhookUrl: settings.webhookUrl ?? '',
        users: settings.users.map((user) => ({ ...user })),
      });
      this.jsonError.set('');
    } catch (error) {
      this.jsonError.set(error instanceof Error ? error.message : '設定JSONを読み込めませんでした。');
    }
  }

  protected exportSettingsJson(): void {
    const current = this.formModel();
    try {
      const json = JSON.stringify(
        {
          webhookUrl: current.webhookUrl.trim() || null,
          users: current.users,
        },
        null,
        2,
      );
      const settings = parseAppSettingsJson(json);
      this.settingsJson.set(JSON.stringify(settings, null, 2));
      this.jsonError.set('');
    } catch (error) {
      this.jsonError.set(error instanceof Error ? error.message : '設定JSONを出力できませんでした。');
    }
  }

  protected addUser(): void {
    this.formModel.update((form) => ({
      ...form,
      users: [...form.users, { id: '', displayName: '', iconUrl: null }],
    }));
  }

  protected removeUser(index: number): void {
    this.formModel.update((form) => ({
      ...form,
      users: form.users.filter((_, userIndex) => userIndex !== index),
    }));
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
