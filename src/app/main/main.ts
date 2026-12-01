import { AfterViewInit, Component, ElementRef, ViewChild, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { FinanceService } from '../core/services/finance.service';
import { APP_TABS, AppTab } from '../core/models/finance.models';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet],
  templateUrl: './main.html'
})
export class MainComponent implements AfterViewInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly finance = inject(FinanceService);

  @ViewChild('biodataDialog') private biodataDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('preferencesDialog') private preferencesDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('mainContent') private mainContent?: ElementRef<HTMLElement>;

  protected readonly username = this.auth.username;
  protected readonly email = this.auth.email;
  protected readonly phone = this.auth.phone;

  protected readonly prefSavingsTarget = this.finance.prefSavingsTarget;
  protected readonly prefActiveAccountsOnly = this.finance.prefActiveAccountsOnly;
  protected readonly prefCashflowAlerts = this.finance.prefCashflowAlerts;

  protected readonly isDarkMode = this.finance.isDarkMode;
  protected readonly activeTab = this.finance.activeTab;
  protected readonly isSidebarCollapsed = signal(false);

  protected editName = '';
  protected editEmail = '';
  protected editPhone = '';
  private isViewReady = false;
  private lastBiodataTrigger = this.auth.biodataModalTrigger();

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe((event) => {
        const segment = event.urlAfterRedirects.replace(/^\//, '').split('/')[0];
        if ((APP_TABS as readonly string[]).includes(segment)) {
          this.finance.setActiveTab(segment as AppTab);
        }
      });

    effect(() => {
      const trigger = this.auth.biodataModalTrigger();
      if (this.isViewReady && trigger !== this.lastBiodataTrigger) {
        this.lastBiodataTrigger = trigger;
        this.openBiodataModal();
      }
    });
  }

  ngAfterViewInit(): void {
    this.isViewReady = true;
    requestAnimationFrame(() => {
      if (this.mainContent) {
        this.mainContent.nativeElement.scrollTop = 0;
      }
    });
  }

  protected toggleTheme(): void {
    this.finance.toggleTheme();
  }

  protected toggleSidebar(): void {
    this.isSidebarCollapsed.update(val => !val);
  }

  protected setActiveTab(tab: AppTab): void {
    this.finance.setActiveTab(tab);
    void this.router.navigate(['/' + tab], { skipLocationChange: true });
    if (this.mainContent) {
      this.mainContent.nativeElement.scrollTop = 0;
    }
  }

  protected openBiodataModal(): void {
    this.editName = this.username();
    this.editEmail = this.email();
    this.editPhone = this.phone();
    this.biodataDialog.nativeElement.showModal();
  }

  protected closeBiodataModal(): void {
    this.biodataDialog.nativeElement.close();
  }

  protected saveBiodata(event: Event): void {
    event.preventDefault();
    this.auth.updateProfile(this.editName, this.editEmail, this.editPhone);
    this.closeBiodataModal();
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
    this.finance.resetActiveTab();
    void this.router.navigate(['/login'], { skipLocationChange: true });
  }
}
