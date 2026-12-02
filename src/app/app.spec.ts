import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { FinanceService } from './core/services/finance.service';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should create the app', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should redirect unauthenticated users to login without changing browser URL', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();

    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);

    await router.navigateByUrl('/');

    expect(router.url).toBe('/login');
    expect(location.path()).toBe('');
  });

  it('should restore saved currentRoute on reload while keeping address bar at root', async () => {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentRoute', 'analitik');

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();

    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);
    const finance = TestBed.inject(FinanceService);

    await router.navigateByUrl('/');

    expect(router.url).toBe('/analitik');
    expect(finance.currentRoute()).toBe('analitik');
    expect(location.path()).toBe('');
  });

  it('should restore saved analitik detail sub-route on reload while keeping address bar at root', async () => {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentRoute', 'analitik/bank');

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();

    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);
    const finance = TestBed.inject(FinanceService);

    await router.navigateByUrl('/');

    expect(router.url).toBe('/analitik/bank');
    expect(finance.currentRoute()).toBe('analitik');
    expect(finance.savedUrl()).toBe('analitik/bank');
    expect(location.path()).toBe('');
  });
});
