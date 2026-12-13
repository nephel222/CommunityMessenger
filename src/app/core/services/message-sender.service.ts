import { inject, Injectable, signal } from '@angular/core';
import { AppSettingsStore } from '../state/app-settings.store';

const MAX_MESSAGE_LENGTH = 2_000;

@Injectable({ providedIn: 'root' })
export class MessageSender {
  private readonly appSettings = inject(AppSettingsStore);

  readonly connectionError = signal<string | null>(null);

  async send(message: string): Promise<boolean> {
    const webhookUrl = this.appSettings.state().webhookUrl;
    if (!webhookUrl) {
      this.connectionError.set('設定からDiscordのWebhook URLを登録してください。');
      return false;
    }

    if (message.trim().length === 0) {
      this.connectionError.set('空のメッセージは送信できません。');
      return false;
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      this.connectionError.set(`メッセージは${MAX_MESSAGE_LENGTH}文字以内で入力してください。`);
      return false;
    }

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message }),
      });
      if (!response.ok) {
        throw new Error(`Discordへの送信に失敗しました（HTTP ${response.status}）。`);
      }

      this.connectionError.set(null);
      return true;
    } catch (error) {
      this.connectionError.set(
        error instanceof Error ? error.message : 'Discordへの送信に失敗しました。',
      );
      return false;
    }
  }
}
