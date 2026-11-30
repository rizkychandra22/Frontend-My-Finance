import { AfterViewInit, Component, signal, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

// Import sub-components
import { OverviewComponent } from './dashboard/dashboard';
import { RekeningComponent } from './rekening/rekening';
import { TransaksiComponent } from './transaksi/transaksi';
import { AnalitikComponent } from './analitik/analitik';
import { ProfileComponent } from './profile/profile';

interface Account {
  id: string;
  name: string;
  type: 'BANK' | 'E-WALLET';
  role: 'SAVINGS_VAULT' | 'DAILY_OPERATIONAL' | 'BILL_SUBSCRIPTION';
  balance: number;
  description: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE' | 'MUTASI';
  source: string;
  dest?: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    OverviewComponent,
    RekeningComponent,
    TransaksiComponent,
    AnalitikComponent,
    ProfileComponent
  ],
  templateUrl: './main.html'
})
export class MainComponent implements AfterViewInit {
  @Output() readonly logoutSuccess = new EventEmitter<void>();

  @ViewChild('biodataDialog') private biodataDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('preferencesDialog') private preferencesDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('mainContent') private mainContent?: ElementRef<HTMLElement>;

  // User details signals
  protected readonly username = signal(localStorage.getItem('username') || 'Rizky Chandra');
  protected readonly email = signal(localStorage.getItem('email') || 'test@example.com');
  protected readonly phone = signal(localStorage.getItem('phone') || '081234567890');

  // Preferences signals (Setting rekening aktif, target menabung, dll)
  protected readonly prefSavingsTarget = signal(localStorage.getItem('pref_savings_target') !== 'false');
  protected readonly prefActiveAccountsOnly = signal(localStorage.getItem('pref_active_accounts') !== 'false');
  protected readonly prefCashflowAlerts = signal(localStorage.getItem('pref_cashflow_alerts') !== 'false');

  // Navigation signals
  protected readonly isDarkMode = signal(localStorage.getItem('theme') === 'dark');
  protected readonly activeTab = signal(localStorage.getItem('activeTab') || 'dashboard'); // 'dashboard' | 'rekening' | 'transaksi' | 'analitik' | 'profile'
  protected readonly isSidebarCollapsed = signal(false);

  // Form states
  protected editName = '';
  protected editEmail = '';
  protected editPhone = '';

  // Mock Data Rekening (3-Bucket Strategy)
  protected readonly accounts = signal<Account[]>([
    {
      id: '1',
      name: 'Seabank',
      type: 'BANK',
      role: 'SAVINGS_VAULT',
      balance: 18500000,
      description: 'Dedicated Rekening Khusus Tabungan (Vault)',
      status: 'ACTIVE'
    },
    {
      id: '2',
      name: 'BCA',
      type: 'BANK',
      role: 'DAILY_OPERATIONAL',
      balance: 5420000,
      description: 'Rekening Operasional Harian, QRIS, & Tarik Tunai',
      status: 'ACTIVE'
    },
    {
      id: '3',
      name: 'Bank Jago',
      type: 'BANK',
      role: 'BILL_SUBSCRIPTION',
      balance: 1280000,
      description: 'Rekening khusus pembayaran otomatis tagihan rutin',
      status: 'ACTIVE'
    },
    {
      id: '4',
      name: 'Gopay',
      type: 'E-WALLET',
      role: 'DAILY_OPERATIONAL',
      balance: 350000,
      description: 'Dompet digital untuk operasional/jajan harian',
      status: 'ACTIVE'
    },
    {
      id: '5',
      name: 'DANA',
      type: 'E-WALLET',
      role: 'DAILY_OPERATIONAL',
      balance: 300000,
      description: 'Dompet digital transaksi harian & QRIS',
      status: 'ACTIVE'
    }
  ]);

  // Target Tabungan
  protected readonly savingsTarget = 30000000;
  
  // Bulanan Aggregates
  protected readonly monthlyIncome = 6200000;
  protected readonly monthlyExpense = 3500000;
  protected readonly monthlyMutation = 1000000;

  // Mock Data Transaksi Terakhir
  protected readonly transactions = signal<Transaction[]>([
    {
      id: 'tx-01',
      type: 'INCOME',
      source: 'Work Salary (Freelance)',
      dest: 'BCA',
      amount: 1500000,
      category: 'FREELANCE',
      description: 'Pelunasan Project Web Dev Company Profile',
      date: 'Hari ini, 10:00'
    },
    {
      id: 'tx-02',
      type: 'EXPENSE',
      source: 'Bank Jago',
      amount: 300000,
      category: 'SUBSCRIPTION',
      description: 'Auto-Debit Tagihan Gemini AI Pro & Internet',
      date: 'Kemarin, 08:30'
    },
    {
      id: 'tx-03',
      type: 'MUTASI',
      source: 'BCA',
      dest: 'Seabank',
      amount: 1000000,
      category: 'MUTASI',
      description: 'Alokasi bulanan tabungan vault',
      date: '26 Agu 2026'
    },
    {
      id: 'tx-04',
      type: 'EXPENSE',
      source: 'Gopay',
      amount: 75000,
      category: 'ENTERTAINMENT',
      description: 'Jajan sore & kopi nongkrong',
      date: '25 Agu 2026'
    },
    {
      id: 'tx-05',
      type: 'INCOME',
      source: 'Cloud Hosting',
      dest: 'BCA',
      amount: 450000,
      category: 'BUSINESS',
      description: 'Langganan server cloud deploy web klien',
      date: '24 Agu 2026'
    }
  ]);

  constructor(private router: Router) {}

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      if (this.mainContent) {
        this.mainContent.nativeElement.scrollTop = 0;
      }
    });
  }

  protected toggleTheme(): void {
    this.isDarkMode.update(val => {
      const newVal = !val;
      localStorage.setItem('theme', newVal ? 'dark' : 'light');
      return newVal;
    });
  }

  protected toggleSidebar(): void {
    this.isSidebarCollapsed.update(val => !val);
  }

  protected setActiveTab(tab: string): void {
    this.activeTab.set(tab);
    localStorage.setItem('activeTab', tab);
    if (this.mainContent) {
      this.mainContent.nativeElement.scrollTop = 0;
    }
  }

  // Biodata Modal Methods (Dipicu oleh tombol "Ubah Biodata" di halaman Profil)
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
    localStorage.setItem('username', this.editName.trim());
    localStorage.setItem('email', this.editEmail.trim());
    localStorage.setItem('phone', this.editPhone.trim());
    this.username.set(this.editName.trim());
    this.email.set(this.editEmail.trim());
    this.phone.set(this.editPhone.trim());
    this.closeBiodataModal();
  }

  // Preferences Modal Methods (Dipicu oleh Icon Gear di Header untuk setting rekening aktif & target menabung)
  protected openPreferencesModal(): void {
    this.preferencesDialog.nativeElement.showModal();
  }

  protected closePreferencesModal(): void {
    this.preferencesDialog.nativeElement.close();
  }

  protected togglePref(key: 'savings' | 'accounts' | 'alerts'): void {
    if (key === 'savings') {
      this.prefSavingsTarget.update(v => {
        const next = !v;
        localStorage.setItem('pref_savings_target', String(next));
        return next;
      });
    } else if (key === 'accounts') {
      this.prefActiveAccountsOnly.update(v => {
        const next = !v;
        localStorage.setItem('pref_active_accounts', String(next));
        return next;
      });
    } else if (key === 'alerts') {
      this.prefCashflowAlerts.update(v => {
        const next = !v;
        localStorage.setItem('pref_cashflow_alerts', String(next));
        return next;
      });
    }
  }

  protected onLogout(): void {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    localStorage.removeItem('phone');
    localStorage.removeItem('activeTab');
    this.logoutSuccess.emit();
  }
}
