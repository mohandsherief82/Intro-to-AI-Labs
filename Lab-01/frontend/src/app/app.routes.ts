import { Routes } from '@angular/router';

/**
 * One route per lab. Every future lab adds one entry here, the same way
 * the 8-puzzle route does — path + lazy-loaded standalone component.
 */
export const routes: Routes = [
  { path: '', redirectTo: 'labs/8-puzzle', pathMatch: 'full' },
  {
    path: 'labs/8-puzzle',
    loadComponent: () =>
      import('./labs/puzzle-8/puzzle-8.component').then((m) => m.Puzzle8Component),
  },
];
