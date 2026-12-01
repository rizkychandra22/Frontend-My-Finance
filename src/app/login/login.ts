import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { FinanceService } from '../core/services/finance.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html'
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly finance = inject(FinanceService);
  private readonly router = inject(Router);

  protected readonly isDarkMode = this.finance.isDarkMode;
  protected readonly identifier = signal('');
  protected readonly password = signal('');
  protected readonly showPassword = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly isLoading = signal(false);

  protected toggleTheme(): void {
    this.finance.toggleTheme();
  }

  protected toggleShowPassword(): void {
    this.showPassword.update(val => !val);
  }

  protected onLogin(event: Event): void {
    event.preventDefault();

    const id = this.identifier().trim();
    const pass = this.password().trim();

    if (!id || !pass) {
      this.errorMessage.set('Silakan masukkan email/nomor telepon dan kata sandi!');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    // Simulasi otentikasi lokal
    setTimeout(() => {
      this.isLoading.set(false);

      if ((id === 'test@example.com' || id === '081234567890') && pass === 'password') {
        this.auth.login('Rizky Chandra', 'test@example.com', '081234567890');
        void this.router.navigate(['/' + this.finance.currentRoute()], { skipLocationChange: true });
      } else {
        this.errorMessage.set('Email/nomor telepon atau kata sandi tidak sesuai!');
      }
    }, 600);
  }
}
