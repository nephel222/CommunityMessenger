import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectorItem } from './selector-item';
import { DEFAULT_SELECTOR_PARTS } from '../selector-structure';

describe('SelectorItem', () => {
  let component: SelectorItem;
  let fixture: ComponentFixture<SelectorItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectorItem],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectorItem);
    fixture.componentRef.setInput('key', 'wylder');
    fixture.detectChanges();
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders an online user icon from the configured URL', () => {
    const iconUrl = 'https://example.com/member.png';
    fixture.componentRef.setInput('key', 'member');
    fixture.componentRef.setInput('selectorParts', {
      ...DEFAULT_SELECTOR_PARTS,
      member: { name: 'Member', value: '<@123456789012345678>', iconUrl },
    });
    fixture.detectChanges();

    const body = fixture.nativeElement.querySelector('.selector-body') as HTMLDivElement;
    expect(body.getAttribute('style')).toContain(iconUrl);
    expect(fixture.nativeElement.textContent).toContain('Member');
  });
});
