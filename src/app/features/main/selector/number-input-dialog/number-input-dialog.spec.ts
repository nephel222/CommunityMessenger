import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NumberInputDialog } from './number-input-dialog';
import { MatDialogRef } from '@angular/material/dialog';
import { MessageSender } from '../../../../core/services/message-sender.service';
import { signal } from '@angular/core';

describe('NumberInputDialog', () => {
  let component: NumberInputDialog;
  let fixture: ComponentFixture<NumberInputDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NumberInputDialog],
      providers: [
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        {
          provide: MessageSender,
          useValue: { send: vi.fn().mockResolvedValue(true), connectionError: signal(null) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NumberInputDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
