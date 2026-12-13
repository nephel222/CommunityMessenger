import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsDialog } from './settings-dialog';
import { MatDialogRef } from '@angular/material/dialog';
import { AppSettingsStore } from '../../../core/state/app-settings.store';

describe('SettingsDialog', () => {
  let component: SettingsDialog;
  let fixture: ComponentFixture<SettingsDialog>;
  let settings: AppSettingsStore;
  let close: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    window.localStorage.clear();
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [SettingsDialog],
      providers: [{ provide: MatDialogRef, useValue: { close } }],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsDialog);
    component = fixture.componentInstance;
    settings = TestBed.inject(AppSettingsStore);
    await fixture.whenStable();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('stores a valid webhook URL', () => {
    const event = new Event('submit', { cancelable: true });
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'https://discord.com/api/webhooks/123456789012345678/token';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(event);

    expect(settings.state().webhookUrl).toBe(
      'https://discord.com/api/webhooks/123456789012345678/token',
    );
    expect(close).toHaveBeenCalledWith(true);
  });

  it('rejects invalid webhook URLs without closing the dialog', () => {
    const event = new Event('submit', { cancelable: true });
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'https://example.com/not-a-webhook';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(event);

    expect(settings.state().webhookUrl).toBeNull();
    expect(close).not.toHaveBeenCalled();
  });

  it('updates and saves a mention user from the settings form', () => {
    fixture.detectChanges();
    fixture.nativeElement.querySelector('#users-content > button').click();
    fixture.detectChanges();

    const userInputs = fixture.nativeElement.querySelectorAll('#users-content li input');
    userInputs[0].value = '123456789012345678';
    userInputs[0].dispatchEvent(new Event('input'));
    userInputs[1].value = 'Member';
    userInputs[1].dispatchEvent(new Event('input'));
    userInputs[2].value = 'https://example.com/member.png';
    userInputs[2].dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(
      new Event('submit', { cancelable: true }),
    );

    expect(settings.state().users).toEqual([
      { id: '123456789012345678', displayName: 'Member', iconUrl: 'https://example.com/member.png' },
    ]);
  });

  it('imports valid settings JSON into the dialog without saving the store', () => {
    fixture.detectChanges();
    fixture.nativeElement.querySelector('mat-expansion-panel-header').click();
    fixture.detectChanges();
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    textarea.value = JSON.stringify({
      webhookUrl: 'https://discord.com/api/webhooks/123456789012345678/token',
      users: [
        { id: '987654321012345678', displayName: 'Imported', iconUrl: 'https://example.com/icon.png' },
      ],
    });
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(settings.state()).toEqual({ webhookUrl: null, users: [] });
    expect((fixture.nativeElement.querySelector('#webhook-form input') as HTMLInputElement).value)
      .toBe('https://discord.com/api/webhooks/123456789012345678/token');
    expect((fixture.nativeElement.querySelector('#users-content li input') as HTMLInputElement).value)
      .toBe('987654321012345678');

    fixture.nativeElement.querySelector('form').dispatchEvent(
      new Event('submit', { cancelable: true }),
    );

    expect(settings.state().users).toEqual([
      { id: '987654321012345678', displayName: 'Imported', iconUrl: 'https://example.com/icon.png' },
    ]);
  });

  it('outputs the current form settings as JSON', () => {
    fixture.detectChanges();
    fixture.nativeElement.querySelector('mat-expansion-panel-header').click();
    fixture.detectChanges();

    fixture.nativeElement.querySelector('mat-expansion-panel button').click();
    fixture.detectChanges();

    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(JSON.parse(textarea.value)).toEqual({ webhookUrl: null, users: [] });
  });
});
