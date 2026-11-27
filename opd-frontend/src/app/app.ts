import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, RouterOutlet, Router } from '@angular/router';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RouterOutlet],
  template: `
    <!-- Simple Login Gate -->
    <div class="login-wrap" *ngIf="!isLoggedIn()">
      <div class="login-box">
        <div class="brand-row">
          <span class="brand-badge">OPD</span>
          <div>
            <h1>CareDesk Clinic</h1>
            <p class="muted">Sign in to access OPD Desk</p>
          </div>
        </div>

        <div class="alert err" *ngIf="loginError()">{{ loginError() }}</div>

        <form (ngSubmit)="signIn()" class="stack">
          <label>
            <span>Username</span>
            <input type="text" [(ngModel)]="username" name="username" placeholder="doctor" required>
          </label>
          <label>
            <span>Password</span>
            <input type="password" [(ngModel)]="password" name="password" placeholder="opd123" required>
          </label>
          <button type="submit" class="btn-indigo" [disabled]="loggingIn()">
            {{ loggingIn() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>
        <p class="hint">Demo credentials: <b>doctor</b> / <b>opd123</b></p>
      </div>
    </div>

    <!-- Main 3-Screen OPD Workspace -->
    <div class="app-shell" *ngIf="isLoggedIn()">
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand">
            <span class="brand-badge">OPD</span>
            <div>
              <div class="brand-title">CareDesk Clinic</div>
              <div class="brand-sub">Outpatient Mini-Module</div>
            </div>
          </div>

          <nav class="nav-pills">
            <a routerLink="/patients" routerLinkActive="active" class="nav-pill">
              <i class="ri-user-add-line"></i> 1. Patients
            </a>
            <a routerLink="/appointments" routerLinkActive="active" class="nav-pill">
              <i class="ri-calendar-check-line"></i> 2. Appointments
            </a>
            <a routerLink="/consultations" routerLinkActive="active" class="nav-pill">
              <i class="ri-stethoscope-line"></i> 3. Consultations
            </a>
          </nav>

          <div class="right-controls">
            <div class="staff-chip">
              <span class="dot"></span>
              <span>{{ activeDoctor() }}</span>
            </div>
            <button class="signout-btn" (click)="signOut()">
              <i class="ri-logout-box-r-line"></i> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main class="container">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .login-wrap {
      min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px;
    }
    .login-box {
      width: 100%; max-width: 380px; background: var(--surface);
      border: 1px solid var(--border); border-radius: var(--radius); padding: 28px;
    }
    .brand-row { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .brand-row h1 { font-size: 18px; font-weight: 700; }
    .muted { font-size: 13px; color: var(--text-muted); }
    .stack { display: flex; flex-direction: column; gap: 12px; }
    label { display: flex; flex-direction: column; gap: 4px; }
    label span { font-size: 12.5px; font-weight: 600; color: var(--text-muted); }
    input {
      padding: 9px 12px; border: 1px solid var(--border); border-radius: 7px; background: var(--bg);
    }
    input:focus { outline: 2px solid var(--indigo-soft); border-color: var(--indigo); background: #fff; }
    .btn-indigo {
      padding: 10px 16px; background: var(--indigo); color: #fff; border: none;
      border-radius: 7px; font-weight: 600; margin-top: 4px;
    }
    .btn-indigo:hover:not(:disabled) { background: var(--indigo-hover); }
    .alert.err { background: var(--red-soft); color: var(--red); padding: 8px 12px; border-radius: 7px; font-size: 13px; margin-bottom: 12px; }
    .hint { margin-top: 14px; font-size: 12.5px; color: var(--text-muted); text-align: center; }

    .app-shell { min-height: 100vh; display: flex; flex-direction: column; }

    .topbar {
      background: var(--surface);
      border-bottom: 2px solid var(--border);
      position: sticky; top: 0; z-index: 50;
    }
    .topbar-inner {
      max-width: 1140px; margin: 0 auto; padding: 12px 20px;
      display: flex; align-items: center; justify-content: space-between;
      gap: 16px; flex-wrap: wrap;
    }

    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-badge {
      background: var(--indigo); color: #fff; font-weight: 800; font-size: 13px;
      padding: 8px 10px; border-radius: 8px; letter-spacing: 0.5px;
    }
    .brand-title { font-weight: 700; font-size: 16px; color: var(--text); }
    .brand-sub { font-size: 11px; color: var(--text-muted); }

    .nav-pills {
      display: flex; gap: 8px; background: var(--surface-alt);
      padding: 5px; border-radius: 10px; border: 1px solid var(--border);
    }
    .nav-pill {
      display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px;
      border-radius: 7px; text-decoration: none; color: var(--text-muted);
      font-weight: 600; font-size: 13.5px; transition: 0.15s ease;
    }
    .nav-pill:hover { color: var(--text); }
    .nav-pill.active { background: var(--indigo); color: #fff; }

    .right-controls { display: flex; align-items: center; gap: 10px; }
    .staff-chip {
      display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px;
      border-radius: 999px; background: var(--indigo-soft); color: var(--indigo);
      font-size: 12.5px; font-weight: 600;
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #16a34a; }

    .signout-btn {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 12px; border-radius: 7px;
      background: var(--red-soft); color: var(--red);
      border: 1px solid #fecaca; font-size: 12.5px; font-weight: 600;
    }
    .signout-btn:hover { background: #fecaca; }

    .container {
      width: 100%; max-width: 1140px; margin: 20px auto; padding: 0 20px; flex: 1;
    }

    @media (max-width: 780px) {
      .topbar-inner { justify-content: center; }
      .nav-pills { width: 100%; justify-content: center; flex-wrap: wrap; }
      .staff-chip { display: none; }
    }
  `]
})
export class App {
  isLoggedIn = signal<boolean>(!!localStorage.getItem('opd_user'));
  activeDoctor = signal<string>(localStorage.getItem('opd_user') || 'Dr. Aarav Mehta');
  loggingIn = signal(false);
  loginError = signal('');

  username = 'doctor';
  password = 'opd123';

  constructor(private api: ApiService, private router: Router) {}

  signIn() {
    this.loginError.set('');
    this.loggingIn.set(true);
    this.api.login(this.username, this.password).subscribe({
      next: (res) => {
        this.loggingIn.set(false);
        const name = res.name || 'Dr. Aarav Mehta';
        localStorage.setItem('opd_user', name);
        this.activeDoctor.set(name);
        this.isLoggedIn.set(true);
        this.router.navigate(['/patients']);
      },
      error: (err) => {
        this.loggingIn.set(false);
        this.loginError.set(err.error?.message || 'Invalid credentials (use doctor / opd123)');
      }
    });
  }

  signOut() {
    localStorage.removeItem('opd_user');
    this.isLoggedIn.set(false);
    this.loginError.set('');
  }
}
