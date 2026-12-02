import { AfterViewInit, Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { FinanceService } from '../core/services/finance.service';
import { APP_ROUTES, ROUTE_LABELS } from '../core/models/finance.models';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './main.html'
})
export class MainComponent implements AfterViewInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly finance = inject(FinanceService);

  @ViewChild('preferencesDialog') private preferencesDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('mainContent') private mainContent?: ElementRef<HTMLElement>;

  protected readonly username = this.auth.username;

  protected readonly prefSavingsTarget = this.finance.prefSavingsTarget;
  protected readonly prefActiveAccountsOnly = this.finance.prefActiveAccountsOnly;
  protected readonly prefCashflowAlerts = this.finance.prefCashflowAlerts;

  protected readonly isDarkMode = this.finance.isDarkMode;
  protected readonly currentRoute = this.finance.currentRoute;
  protected readonly routeLabels = ROUTE_LABELS;
  protected readonly isSidebarCollapsed = signal(false);

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe((event) => {
        const cleanPath = event.urlAfterRedirects.replace(/^\//, '');
        const topSegment = cleanPath.split('/')[0];
        if ((APP_ROUTES as readonly string[]).includes(topSegment)) {
          this.finance.setCurrentUrl(cleanPath);
        }
      });
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => this.scrollToTop());
  }

  protected toggleTheme(): void {
    this.finance.toggleTheme();
  }

  protected toggleSidebar(): void {
    this.isSidebarCollapsed.update(val => !val);
  }

  protected scrollToTop(): void {
    if (this.mainContent) {
      this.mainContent.nativeElement.scrollTop = 0;
    }
  }

  protected openPreferencesModal(): void {
    this.preferencesDialog.nativeElement.showModal();
  }

  protected closePreferencesModal(): void {
    this.preferencesDialog.nativeElement.close();
  }

  protected togglePref(key: 'savings' | 'accounts' | 'alerts'): void {
    this.finance.togglePref(key);
  }

  protected onLogout(): void {
    this.auth.logout();
    this.finance.resetRoute();
    void this.router.navigate(['/login'], { skipLocationChange: true });
  }
}
