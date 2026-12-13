import { TestBed } from '@angular/core/testing';
import { MessageSender } from './message-sender.service';
import { AppSettingsStore } from '../state/app-settings.store';

describe('MessageSender', () => {
  let sender: MessageSender;
  let settings: AppSettingsStore;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    window.localStorage.clear();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    TestBed.configureTestingModule({
      providers: [MessageSender, AppSettingsStore],
    });

    sender = TestBed.inject(MessageSender);
    settings = TestBed.inject(AppSettingsStore);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it('sends only the message content to the entered webhook URL', async () => {
    settings.setWebhookUrl('https://discord.com/api/webhooks/123456789012345678/token');
    fetchMock.mockResolvedValue({ ok: true, status: 204 });

    expect(await sender.send('hello')).toBe(true);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith(
      'https://discord.com/api/webhooks/123456789012345678/token',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: 'hello' }),
      },
    );
    expect(sender.connectionError()).toBeNull();
  });

  it('does not send until a webhook URL is configured', async () => {
    expect(await sender.send('hello')).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sender.connectionError()).toContain('Webhook URL');
  });

  it('rejects empty messages', async () => {
    settings.setWebhookUrl('https://discord.com/api/webhooks/123456789012345678/token');

    expect(await sender.send('   ')).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sender.connectionError()).toContain('空のメッセージ');
  });

  it('reports an unsuccessful webhook response', async () => {
    settings.setWebhookUrl('https://discord.com/api/webhooks/123456789012345678/token');
    fetchMock.mockResolvedValue({ ok: false, status: 404 });

    expect(await sender.send('hello')).toBe(false);
    expect(sender.connectionError()).toContain('HTTP 404');
  });
});
