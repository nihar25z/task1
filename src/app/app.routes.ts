import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { authGuard } from './core/guard/auth-guard';

export const routes: Routes = [
    {
        path:'login',
        component:Login
    },
    {
        path:'institutes',
        loadComponent: () => import('./features/institude/institude-list/institude-list').then(m => m.InstitudeList),   
        canActivate: [authGuard]
    },
    { path: '', redirectTo: '/login', pathMatch: 'full' },

];
