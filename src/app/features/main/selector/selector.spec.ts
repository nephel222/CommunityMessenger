import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectorScreen } from './selector';
import { MessageSender } from '../../../core/services/message-sender.service';
import { signal } from '@angular/core';
import { AppSettingsStore } from '../../../core/state/app-settings.store';

describe('SelectorScreen', () => {
  let component: SelectorScreen;
  let fixture: ComponentFixture<SelectorScreen>;
  let send: ReturnType<typeof vi.fn>;
  let settings: AppSettingsStore;

  beforeEach(async () => {
    window.localStorage.clear();
    send = vi.fn().mockResolvedValue(true);
    await TestBed.configureTestingModule({
      imports: [SelectorScreen],
      providers: [
        {
          provide: MessageSender,
          useValue: { send, connectionError: signal(null) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectorScreen);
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

  it('sends non-empty text and clears the draft', async () => {
    component.messageDraft.set('  hello  ');
    const event = new Event('submit', { cancelable: true });

    await component.submitText(event as SubmitEvent);

    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith('hello');
    expect(component.messageDraft()).toBe('');
    expect(event.defaultPrevented).toBe(true);
  });

  it('does not send an empty text message', async () => {
    component.messageDraft.set('  ');

    await component.submitText(new Event('submit') as SubmitEvent);

    expect(send).not.toHaveBeenCalled();
  });

  it('generates positioned mention selectors from saved users', () => {
    settings.setUsers([
      { id: '111111111111111111', displayName: 'MemberOne', iconUrl: 'https://example.com/a.png' },
      { id: '222222222222222222', displayName: 'MemberTwo', iconUrl: null },
      { id: '333333333333333333', displayName: 'MemberThree', iconUrl: null },
      { id: '444444444444444444', displayName: 'MemberFour', iconUrl: null },
      { id: '555555555555555555', displayName: 'MemberFive', iconUrl: null },
      { id: '666666666666666666', displayName: 'MemberSix', iconUrl: null },
    ]);

    const userGroup = component.selectors()['users'];
    const children = userGroup.children ?? {};

    expect(Object.keys(children)).toHaveLength(6);
    expect(children['user-0']?.position).not.toEqual(children['user-1']?.position);
    expect(component.selectorParts()['user-0']).toEqual({
      name: 'MemberOne',
      value: '<@111111111111111111>',
      iconUrl: 'https://example.com/a.png',
    });
  });
});
