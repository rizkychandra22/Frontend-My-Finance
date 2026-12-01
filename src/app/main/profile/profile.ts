import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { FinanceService } from '../../core/services/finance.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html'
})
export class ProfileComponent {
  private readonly auth = inject(AuthService);
  private readonly finance = inject(FinanceService);
  private readonly router = inject(Router);

  protected readonly username = this.auth.username;
  protected readonly email = this.auth.email;
  protected readonly phone = this.auth.phone;
  protected readonly isDarkMode = this.finance.isDarkMode;

  protected openEditBiodata(): void {
    this.auth.requestOpenBiodataModal();
  }

  protected onLogout(): void {
    this.auth.logout();
    this.finance.resetActiveTab();
    void this.router.navigate(['/login'], { skipLocationChange: true });
  }
}
