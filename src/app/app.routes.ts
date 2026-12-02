import { Routes } from '@angular/router';
import { authGuard, guestGuard, restoreRouteGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./login/login').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./main/main').then(m => m.MainComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        canActivate: [restoreRouteGuard],
        loadComponent: () => import('./main/dashboard/dashboard').then(m => m.OverviewComponent)
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./main/dashboard/dashboard').then(m => m.OverviewComponent)
      },
      {
        path: 'rekening',
        loadComponent: () => import('./main/rekening/rekening').then(m => m.RekeningComponent)
      },
      {
        path: 'transaksi',
        loadComponent: () => import('./main/transaksi/transaksi').then(m => m.TransaksiComponent)
      },
      {
        path: 'analitik',
        loadComponent: () => import('./main/analitik/analitik').then(m => m.AnalitikComponent)
      },
      {
        path: 'analitik/:group',
        loadComponent: () => import('./main/analitik/analitik-detail').then(m => m.AnalitikDetailComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./main/profile/profile').then(m => m.ProfileComponent)
      }
    ]
  },
  {
    path: '**',
    canActivate: [authGuard, restoreRouteGuard],
    loadComponent: () => import('./main/dashboard/dashboard').then(m => m.OverviewComponent)
  }
];
