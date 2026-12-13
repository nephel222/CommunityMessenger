import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectorGroup } from './selector-group';

describe('SelectorGroup', () => {
  let component: SelectorGroup;
  let fixture: ComponentFixture<SelectorGroup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectorGroup],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectorGroup);
    fixture.componentRef.setInput('key', 'character');
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelector('mat-icon').classList).toContain('material-symbols-rounded');
  });
});
