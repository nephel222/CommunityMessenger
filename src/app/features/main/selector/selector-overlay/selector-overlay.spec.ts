import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectorOverlay } from './selector-overlay';
import { DEFAULT_SELECTOR_PARTS, DEFAULT_SELECTOR_STRUCTOR } from '../selector-structure';

describe('SelectorOverlay', () => {
  let component: SelectorOverlay;
  let fixture: ComponentFixture<SelectorOverlay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectorOverlay],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectorOverlay);
    fixture.componentRef.setInput('groupData', DEFAULT_SELECTOR_STRUCTOR['character']);
    fixture.componentRef.setInput('pointerId', 7);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends display names for characters and bosses while retaining emoji codes elsewhere', () => {
    expect(DEFAULT_SELECTOR_PARTS['wylder']).toEqual({
      name: '追跡者',
      value: '追跡者',
      image: 'character/wylder',
    });
    expect(DEFAULT_SELECTOR_PARTS['enemyBoss01']).toEqual({
      name: 'グラディウス',
      value: 'グラディウス',
      image: 'enemy/gladius',
    });
    expect(DEFAULT_SELECTOR_PARTS['enemy01']?.value).toBe(':demi_human_queen:');
    expect(DEFAULT_SELECTOR_PARTS['place01']?.value).toBe('<:grace:1581479580210823280>');
    expect(Object.values(DEFAULT_SELECTOR_PARTS).every(({ value }) => !value.includes('undefined'))).toBe(true);
  });

  it('sends the value of the selector under the released pointer', () => {
    const selector = fixture.nativeElement.querySelector('[data-selector-key="wylder"]');
    const previousDescriptor = Object.getOwnPropertyDescriptor(document, 'elementFromPoint');
    const values: string[] = [];
    let closed = 0;
    component.selection.subscribe((value) => values.push(value));
    component.pointerLeave.subscribe(() => closed++);

    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: () => selector,
    });

    try {
      component.release({ pointerId: 7, clientX: 20, clientY: 30 } as PointerEvent);
    } finally {
      if (previousDescriptor) {
        Object.defineProperty(document, 'elementFromPoint', previousDescriptor);
      } else {
        Reflect.deleteProperty(document, 'elementFromPoint');
      }
    }

    expect(values).toEqual(['追跡者']);
    expect(closed).toBe(1);
  });

  it('ignores pointer releases from a different pointer', () => {
    const values: string[] = [];
    component.selection.subscribe((value) => values.push(value));

    component.release({ pointerId: 8, clientX: 20, clientY: 30 } as PointerEvent);

    expect(values).toEqual([]);
  });

  it('resolves a dynamic mention selector value', () => {
    const userKey = 'user-123456789012345678';
    const selector = document.createElement('app-selector-item');
    const previousDescriptor = Object.getOwnPropertyDescriptor(document, 'elementFromPoint');
    const values: string[] = [];
    component.selection.subscribe((value) => values.push(value));

    fixture.componentRef.setInput('groupData', {
      position: { x: 0, y: 0 },
      children: { [userKey]: { position: { x: 0, y: 0 } } },
    });
    fixture.componentRef.setInput('selectorParts', {
      ...DEFAULT_SELECTOR_PARTS,
      [userKey]: { name: 'Member', value: '<@123456789012345678>' },
    });
    fixture.detectChanges();
    selector.dataset['selectorKey'] = userKey;

    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: () => selector,
    });

    try {
      component.release({ pointerId: 7, clientX: 20, clientY: 30 } as PointerEvent);
    } finally {
      if (previousDescriptor) {
        Object.defineProperty(document, 'elementFromPoint', previousDescriptor);
      } else {
        Reflect.deleteProperty(document, 'elementFromPoint');
      }
    }

    expect(values).toEqual(['<@123456789012345678>']);
  });
});
