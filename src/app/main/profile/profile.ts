import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { FinanceService } from '../../core/services/finance.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html'
})
export class ProfileComponent {
  private readonly auth = inject(AuthService);
  private readonly finance = inject(FinanceService);
  private readonly router = inject(Router);

  @ViewChild('biodataDialog') private biodataDialog!: ElementRef<HTMLDialogElement>;

  protected readonly username = this.auth.username;
  protected readonly email = this.auth.email;
  protected readonly phone = this.auth.phone;
  protected readonly isDarkMode = this.finance.isDarkMode;

  protected editName = '';
  protected editEmail = '';
  protected editPhone = '';

  protected openEditBiodata(): void {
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

  protected onLogout(): void {
    this.auth.logout();
    this.finance.resetActiveTab();
    void this.router.navigate(['/login'], { skipLocationChange: true });
  }
}
