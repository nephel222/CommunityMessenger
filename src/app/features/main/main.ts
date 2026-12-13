import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SelectorScreen } from './selector/selector';
import { SettingsDialog } from './settings-dialog/settings-dialog';

@Component({
  imports: [MatButtonModule, MatIconModule, SelectorScreen],
  selector: 'app-main',
  styleUrl: './main.scss',
  templateUrl: './main.html',
})
export class Main {
  private readonly dialog = inject(MatDialog);

  openSettings(): void {
    this.dialog.open(SettingsDialog, {
      width: '32rem',
      maxWidth: '95vw',
    });
  }
}
