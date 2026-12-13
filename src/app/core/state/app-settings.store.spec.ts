import { AppSettingsStore, APP_SETTINGS_STORAGE_KEY } from './app-settings.store';

describe('AppSettingsStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('persists and restores the webhook URL and mention users', () => {
    const store = new AppSettingsStore();
    store.setWebhookUrl(' https://discord.com/api/webhooks/123456789012345678/token ');
    store.setUsers([
      {
        id: '987654321012345678',
        displayName: 'Member',
        iconUrl: 'https://pbs.twimg.com/profile_images/member.png',
      },
    ]);

    const restored = new AppSettingsStore();

    expect(restored.state()).toEqual({
      webhookUrl: 'https://discord.com/api/webhooks/123456789012345678/token',
      users: [
        {
          id: '987654321012345678',
          displayName: 'Member',
          iconUrl: 'https://pbs.twimg.com/profile_images/member.png',
        },
      ],
    });
    expect(restored.persistenceError()).toBeNull();
  });

  it('reports invalid persisted data instead of silently accepting it', () => {
    window.localStorage.setItem(APP_SETTINGS_STORAGE_KEY, '{invalid');

    const store = new AppSettingsStore();

    expect(store.state()).toEqual({ webhookUrl: null, users: [] });
    expect(store.persistenceError()).toContain('読み込めませんでした');
  });

  it('applies URL properties after restoring local settings', () => {
    const stored = new AppSettingsStore();
    stored.setWebhookUrl('https://discord.com/api/webhooks/111111111111111111/old-token');
    stored.setUsers([{ id: '111111111111111111', displayName: 'Old member', iconUrl: null }]);

    const params = new URLSearchParams({
      WebhookURL: 'https://discord.com/api/webhooks/222222222222222222/new-token',
      Users: JSON.stringify([
        { id: '222222222222222222', displayName: 'New member', iconUrl: null },
      ]),
    });
    window.history.replaceState(null, '', `/?${params.toString()}`);

    const restored = new AppSettingsStore();

    expect(restored.state()).toEqual({
      webhookUrl: 'https://discord.com/api/webhooks/222222222222222222/new-token',
      users: [{ id: '222222222222222222', displayName: 'New member', iconUrl: null }],
    });
    expect(window.location.search).toBe('');
  });

  it('keeps restored settings and reports malformed URL properties', () => {
    const stored = new AppSettingsStore();
    stored.setWebhookUrl('https://discord.com/api/webhooks/111111111111111111/old-token');
    window.history.replaceState(null, '', '/?webhookUrl=https%3A%2F%2Fexample.com%2Fbad');

    const restored = new AppSettingsStore();

    expect(restored.state().webhookUrl).toBe(
      'https://discord.com/api/webhooks/111111111111111111/old-token',
    );
    expect(restored.initializationError()).toContain('WebhookURL');
  });

  it('rejects invalid mention IDs and unsafe icon URLs', () => {
    const store = new AppSettingsStore();

    expect(() =>
      store.setUsers([{ id: 'not-an-id', displayName: 'Member', iconUrl: null }]),
    ).toThrow('数字のID');
    expect(() =>
      store.setUsers([
        { id: '123456789012345678', displayName: 'Member', iconUrl: 'javascript:alert(1)' },
      ]),
    ).toThrow('有効なHTTPS URL');
    expect(store.state().users).toEqual([]);
  });

  it('migrates version one users and adds an empty icon URL', () => {
    window.localStorage.setItem(
      APP_SETTINGS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        webhookUrl: 'https://discord.com/api/webhooks/111111111111111111/old-token',
        users: [{ id: '111111111111111111', displayName: 'Member' }],
      }),
    );

    const store = new AppSettingsStore();

    expect(store.state()).toEqual({
      webhookUrl: 'https://discord.com/api/webhooks/111111111111111111/old-token',
      users: [{ id: '111111111111111111', displayName: 'Member', iconUrl: null }],
    });
    expect(JSON.parse(window.localStorage.getItem(APP_SETTINGS_STORAGE_KEY) ?? '{}').version).toBe(3);
  });

  it('preserves the webhook and reports that version two usernames need IDs', () => {
    window.localStorage.setItem(
      APP_SETTINGS_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        webhookUrl: 'https://discord.com/api/webhooks/111111111111111111/old-token',
        users: ['Member'],
      }),
    );

    const store = new AppSettingsStore();

    expect(store.state()).toEqual({
      webhookUrl: 'https://discord.com/api/webhooks/111111111111111111/old-token',
      users: [],
    });
    expect(store.initializationError()).toContain('Discord IDがない');
  });
});
