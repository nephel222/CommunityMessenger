import { Injectable, signal } from '@angular/core';

export const APP_SETTINGS_STORAGE_KEY = 'community-messenger.settings';
const STORAGE_VERSION = 3;
const WEBHOOK_PATH = /^\/api\/webhooks\/\d+\/[A-Za-z0-9._-]+\/?$/;

export interface MentionUser {
  readonly id: string;
  readonly displayName: string;
  readonly iconUrl: string | null;
}

export interface AppSettings {
  readonly webhookUrl: string | null;
  readonly users: readonly MentionUser[];
}

interface StoredAppSettings extends AppSettings {
  version: typeof STORAGE_VERSION;
}

type AppSettingsUpdate = {
  webhookUrl?: string | null;
  users?: readonly MentionUser[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseUsers(value: unknown): MentionUser[] {
  if (!Array.isArray(value)) {
    throw new Error('Usersはユーザー情報の配列で指定してください。');
  }

  const ids = new Set<string>();
  return value.map((candidate) => {
    if (
      !isRecord(candidate) ||
      typeof candidate['id'] !== 'string' ||
      !/^\d+$/.test(candidate['id']) ||
      typeof candidate['displayName'] !== 'string' ||
      candidate['displayName'].trim().length === 0
    ) {
      throw new Error('ユーザーには数字のIDと空でないユーザー名を指定してください。');
    }

    if (ids.has(candidate['id'])) {
      throw new Error('ユーザーIDは重複できません。');
    }

    const rawIconUrl = candidate['iconUrl'];
    const iconUrl = typeof rawIconUrl === 'string' ? rawIconUrl.trim() || null : rawIconUrl ?? null;
    if (typeof iconUrl !== 'string' && iconUrl !== null) {
      throw new Error('アイコンURLはHTTPS URLまたはnullで指定してください。');
    }
    if (typeof iconUrl === 'string' && !isHttpsUrl(iconUrl)) {
      throw new Error('アイコンURLは有効なHTTPS URLで指定してください。');
    }

    ids.add(candidate['id']);
    return {
      id: candidate['id'],
      displayName: candidate['displayName'].trim(),
      iconUrl,
    };
  });
}

function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.username === '' && url.password === '';
  } catch {
    return false;
  }
}

export function isDiscordWebhookUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return (
      url.protocol === 'https:' &&
      ['discord.com', 'discordapp.com'].includes(url.hostname) &&
      url.username === '' &&
      url.password === '' &&
      url.hash === '' &&
      WEBHOOK_PATH.test(url.pathname)
    );
  } catch {
    return false;
  }
}

function parseSettingsData(value: unknown): AppSettings {
  if (
    !isRecord(value) ||
    !(value['webhookUrl'] === null || typeof value['webhookUrl'] === 'string') ||
    !Array.isArray(value['users'])
  ) {
    throw new Error('設定JSONはwebhookUrlとusersを含むオブジェクトで指定してください。');
  }

  const webhookUrl = typeof value['webhookUrl'] === 'string' ? value['webhookUrl'].trim() : null;
  if (typeof webhookUrl === 'string' && !isDiscordWebhookUrl(webhookUrl)) {
    throw new Error('Webhook URLが正しくありません。');
  }

  return { webhookUrl, users: parseUsers(value['users']) };
}

function parseStoredSettings(value: unknown): AppSettings {
  if (!isRecord(value) || value['version'] !== STORAGE_VERSION) {
    throw new Error('保存データの形式が正しくありません。');
  }

  return parseSettingsData(value);
}

export function parseAppSettingsJson(json: string): AppSettings {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw new Error('JSONの構文が正しくありません。');
  }

  return parseSettingsData(value);
}

function migrateStoredSettings(value: unknown): AppSettings {
  if (isRecord(value) && value['version'] === 1 && Array.isArray(value['users'])) {
    const users = value['users'].map((user) => {
      if (!isRecord(user)) {
        throw new Error('保存済みユーザー情報を移行できません。');
      }

      return {
        id: user['id'],
        displayName: user['displayName'],
        iconUrl: null,
      };
    });

    return parseSettingsData({
      webhookUrl: value['webhookUrl'],
      users,
    });
  }

  if (isRecord(value) && value['version'] === 2) {
    return parseSettingsData({
      webhookUrl: value['webhookUrl'],
      users: [],
    });
  }

  return parseStoredSettings(value);
}

@Injectable({ providedIn: 'root' })
export class AppSettingsStore {
  private readonly current = signal<AppSettings>({
    webhookUrl: null,
    users: [],
  });
  readonly state = this.current.asReadonly();
  readonly persistenceError = signal<string | null>(null);
  readonly initializationError = signal<string | null>(null);
  private migrationNotice: string | null = null;

  constructor() {
    this.restore();
    this.applyUrlProperties();
  }

  setWebhookUrl(value: string | null): void {
    const webhookUrl = value?.trim() || null;
    if (webhookUrl !== null && !isDiscordWebhookUrl(webhookUrl)) {
      throw new Error('DiscordのWebhook URLを入力してください。');
    }

    this.updateSettings({ webhookUrl });
  }

  setUsers(users: readonly MentionUser[]): void {
    this.updateSettings({ users });
  }

  updateSettings(update: AppSettingsUpdate): void {
    const current = this.current();
    const normalized = parseSettingsData({
      version: STORAGE_VERSION,
      webhookUrl: update.webhookUrl === undefined ? current.webhookUrl : update.webhookUrl,
      users: update.users ?? current.users,
    });

    this.save(normalized);
    this.initializationError.set(null);
  }

  private restore(): void {
    try {
      const saved = window.localStorage.getItem(APP_SETTINGS_STORAGE_KEY);
      if (saved === null) {
        return;
      }

      const parsed: unknown = JSON.parse(saved);
      const restored = migrateStoredSettings(parsed);
      this.current.set(restored);
      if (isRecord(parsed) && (parsed['version'] === 1 || parsed['version'] === 2)) {
        if (parsed['version'] === 2) {
          this.migrationNotice =
            '以前のユーザー設定にはDiscord IDがないため、ユーザー情報を引き継げませんでした。設定から再登録してください。';
        }
        try {
          this.save(restored);
        } catch {
          return;
        }
      }
      this.persistenceError.set(null);
    } catch {
      this.persistenceError.set('保存済み設定を読み込めませんでした。設定を確認して保存し直してください。');
    }
  }

  private applyUrlProperties(): void {
    const params = new URLSearchParams(window.location.search);
    const update: AppSettingsUpdate = {};
    const errors: string[] = [];
    const appliedKeys: string[] = [];
    const webhookKey = ['WebhookURL', 'webhookUrl', 'webhookURL'].find((key) => params.has(key));
    const usersKey = ['Users', 'users'].find((key) => params.has(key));

    if (webhookKey) {
      const webhookUrl = params.get(webhookKey)?.trim() ?? '';
      if (webhookUrl === '' || isDiscordWebhookUrl(webhookUrl)) {
        update.webhookUrl = webhookUrl || null;
        appliedKeys.push(webhookKey);
      } else {
        errors.push('WebhookURLプロパティが有効なDiscord Webhook URLではありません。');
      }
    }

    if (usersKey) {
      try {
        const users: unknown = JSON.parse(params.get(usersKey) ?? '');
        update.users = parseUsers(users);
        appliedKeys.push(usersKey);
      } catch {
        errors.push('Usersプロパティはユーザー情報のJSON配列で指定してください。');
      }
    }

    if (usersKey && update.users !== undefined) {
      this.migrationNotice = null;
    }

    let updated = false;
    if (update.webhookUrl !== undefined || update.users !== undefined) {
      try {
        this.updateSettings(update);
        updated = true;
      } catch (error) {
        errors.push(error instanceof Error ? error.message : 'URLプロパティを適用できませんでした。');
      }
    }

    if (updated && appliedKeys.length > 0) {
      try {
        const url = new URL(window.location.href);
        for (const key of appliedKeys) {
          url.searchParams.delete(key);
        }
        window.history.replaceState(
          window.history.state,
          '',
          `${url.pathname}${url.search}${url.hash}`,
        );
      } catch {
        errors.push('適用したURLプロパティをアドレスから除去できませんでした。');
      }
    }

    const notices = [errors.join(' '), this.migrationNotice].filter(Boolean);
    this.initializationError.set(notices.length > 0 ? notices.join(' ') : null);
  }

  private save(settings: AppSettings): void {
    const stored: StoredAppSettings = {
      version: STORAGE_VERSION,
      ...settings,
    };

    try {
      window.localStorage.setItem(APP_SETTINGS_STORAGE_KEY, JSON.stringify(stored));
    } catch {
      const message = 'ブラウザーのローカルストレージに設定を保存できませんでした。';
      this.persistenceError.set(message);
      throw new Error(message);
    }

    this.current.set(settings);
    this.persistenceError.set(null);
  }
}
