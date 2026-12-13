import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MessageSender } from '../../../../core/services/message-sender.service';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  imports: [
    MatButtonModule,
    MatIcon
],
  selector: 'app-number-input-dialog',
  styleUrl: './number-input-dialog.scss',
  templateUrl: './number-input-dialog.html',
})
export class NumberInputDialog {
  private readonly dialogRef = inject(MatDialogRef<NumberInputDialog>);
  protected readonly messageSender = inject(MessageSender);
  
  value = signal<string>('');
  arr = Array.from({ length: 9 });

  addValue(value:string): void {
    this.value.update((acc) => acc + value);
  };
  backspace():void {
    this.value.update((acc) => acc.slice(0, -1))
  }

  async submit(value: string): Promise<void> {
    if (await this.messageSender.send(value)) {
      this.dialogRef.close();
    }
  };
}
