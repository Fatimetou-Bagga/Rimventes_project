import { Routes } from '@angular/router';
import { AuthGuard, AdminGuard } from './shared/guards/guards';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/client/products',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    path: 'client',
    canActivate: [AuthGuard],
    loadChildren: () => import('./client/client.routes').then(m => m.CLIENT_ROUTES)
  },
  {
    path: 'admin',
    canActivate: [AuthGuard, AdminGuard],
    loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES)
  }
];
