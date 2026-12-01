import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  readonly isLoggedIn = signal<boolean>(localStorage.getItem('isLoggedIn') === 'true');
  readonly username = signal<string>(localStorage.getItem('username') || 'Rizky Chandra');
  readonly email = signal<string>(localStorage.getItem('email') || 'test@example.com');
  readonly phone = signal<string>(localStorage.getItem('phone') || '081234567890');

  /** Counter signal to trigger opening the biodata modal from routed child pages. */
  readonly biodataModalTrigger = signal(0);

  login(username: string, email: string, phone: string): void {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('username', username);
    localStorage.setItem('email', email);
    localStorage.setItem('phone', phone);
    this.isLoggedIn.set(true);
    this.username.set(username);
    this.email.set(email);
    this.phone.set(phone);
  }

  updateProfile(username: string, email: string, phone: string): void {
    const cleanName = username.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    localStorage.setItem('username', cleanName);
    localStorage.setItem('email', cleanEmail);
    localStorage.setItem('phone', cleanPhone);
    this.username.set(cleanName);
    this.email.set(cleanEmail);
    this.phone.set(cleanPhone);
  }

  requestOpenBiodataModal(): void {
    this.biodataModalTrigger.update(n => n + 1);
  }

  logout(): void {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    localStorage.removeItem('phone');
    localStorage.removeItem('activeTab');
    this.isLoggedIn.set(false);
    this.username.set('Rizky Chandra');
    this.email.set('test@example.com');
    this.phone.set('081234567890');
  }
}
