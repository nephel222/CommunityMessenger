import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/main/main').then((module) => module.Main) },
  { path: 'main', redirectTo: '' },
  { path: '**', redirectTo: '' },
];
