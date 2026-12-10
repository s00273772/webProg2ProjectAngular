import { Routes } from '@angular/router';
import { TrailList } from './features/trails/pages/trail-list/trail-list';
import { TrailDetails } from './features/trails/pages/trail-details/trail-details';
import { TrailForm } from './features/trails/pages/trail-form/trail-form';
import { HikerTrailList } from './features/hikerTrails/pages/hiker-trail-list/hiker-trail-list';
import { HikerTrailForm } from './features/hikerTrails/pages/hiker-trail-form/hiker-trail-form';
import { HikerTrailDetails } from './features/hikerTrails/pages/hiker-trail-details/hiker-trail-details';
import { Register } from './features/auth/pages/register/register';
import { Login } from './features/auth/pages/login/login';
import { authGuard } from './core/auth/auth-guard';

export const routes: Routes = [

    {
        path: '',
        redirectTo: 'trails',
        pathMatch: 'full'
    },
    {
        path: 'trails',
        component: TrailList
    },
    {
        path:'trails/new',
        component: TrailForm, canActivate: [authGuard]
    },
    {
        path: 'trails/:id',
        component: TrailDetails, canActivate: [authGuard]
    },
  /*   {
        path: 'trails/:id/edit',
        component: TrailForm, canActivate: [authGuard]
    },
   {
        path: 'hikers',
        component: HikerList
    },
    {
        path:'hikers/new',
        component: HikerForm
    },
    {
        path: 'hikers/:id',
        component: HikerDetails
    },
    {
        path: 'hikers/:id/edit',
        component: HikerForm, canActivate: [authGuard]
    },*/
    {
        path: 'hikerTrails',
        component: HikerTrailList, canActivate: [authGuard]
    },
    /*{
        path:'hikerTrails/new',
        component: HikerTrailForm, canActivate: [authGuard]
    },*/
    //logging a hike for a trail
    {
        path:'hikerTrails/new/:id',
        component: HikerTrailForm, canActivate: [authGuard]
    },
    {
        path: 'hikerTrails/:id',
        component: HikerTrailDetails, canActivate: [authGuard]
    },
    //editing an existing hikerTrail
    {
        path: 'hikerTrails/:id/edit',
        component: HikerTrailForm, canActivate: [authGuard]
    },
    {
        path: 'register',
        component: Register
    },
    {
        
        path: 'login',
        component: Login
    },
    

];
