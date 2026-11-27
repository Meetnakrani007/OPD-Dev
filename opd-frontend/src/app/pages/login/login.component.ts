import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="login-left">
        <div class="branding">
          <div class="brand-icon"><i class="ri-heart-pulse-line"></i></div>
          <h1>OPD Management</h1>
          <p>Out-Patient Department — Digital Health Module</p>
        </div>
        <div class="features">
          <div class="feature-item">
            <i class="ri-user-heart-line"></i>
            <div>
              <strong>Patient Registration</strong>
              <span>Register & search patients instantly</span>
            </div>
          </div>
          <div class="feature-item">
            <i class="ri-calendar-check-line"></i>
            <div>
              <strong>Appointment Booking</strong>
              <span>Schedule & manage OPD visits</span>
            </div>
          </div>
          <div class="feature-item">
            <i class="ri-stethoscope-line"></i>
            <div>
              <strong>Consultation Summary</strong>
              <span>Record vitals & clinical notes</span>
            </div>
          </div>
        </div>
      </div>

      <div class="login-right">
        <div class="login-card">
          <div class="card-header">
            <h2>Sign In</h2>
            <p>Enter your credentials to access the OPD system</p>
          </div>

          <div class="form-group">
            <label>Username</label>
            <div class="input-wrapper">
              <i class="ri-user-line"></i>
              <input type="text" [(ngModel)]="username" placeholder="doctor" (keyup.enter)="onLogin()">
            </div>
          </div>

          <div class="form-group">
            <label>Password</label>
            <div class="input-wrapper">
              <i class="ri-lock-line"></i>
              <input type="password" [(ngModel)]="password" placeholder="opd123" (keyup.enter)="onLogin()">
            </div>
          </div>

          <div class="error-msg" *ngIf="error">
            <i class="ri-error-warning-line"></i> {{ error }}
          </div>

          <button class="login-btn" (click)="onLogin()" [disabled]="loading">
            <span *ngIf="!loading">Sign In <i class="ri-arrow-right-line"></i></span>
            <span *ngIf="loading">Signing in...</span>
          </button>

          <div class="hint">
            <i class="ri-information-line"></i>
            Demo: <strong>doctor / opd123</strong> or <strong>admin / opd123</strong>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      display: flex;
      min-height: 100vh;
    }

    .login-left {
      flex: 1;
      background: linear-gradient(135deg, #0d9488 0%, #0f766e 50%, #115e59 100%);
      color: white;
      padding: 60px 50px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }

    .login-left::before {
      content: '';
      position: absolute;
      top: -20%;
      right: -20%;
      width: 60%;
      height: 60%;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 50%;
    }

    .login-left::after {
      content: '';
      position: absolute;
      bottom: -15%;
      left: -10%;
      width: 50%;
      height: 50%;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 50%;
    }

    .branding {
      margin-bottom: 48px;
      position: relative;
      z-index: 1;
    }

    .brand-icon {
      width: 64px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      font-size: 2rem;
      margin-bottom: 20px;
    }

    .branding h1 {
      font-size: 2.2rem;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .branding p {
      font-size: 1rem;
      opacity: 0.8;
    }

    .features {
      display: flex;
      flex-direction: column;
      gap: 20px;
      position: relative;
      z-index: 1;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px 20px;
      background: rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(8px);
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .feature-item i {
      font-size: 1.6rem;
      opacity: 0.9;
    }

    .feature-item div {
      display: flex;
      flex-direction: column;
    }

    .feature-item strong {
      font-size: 0.95rem;
      font-weight: 600;
    }

    .feature-item span {
      font-size: 0.82rem;
      opacity: 0.7;
    }

    .login-right {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
      background: var(--bg);
    }

    .login-card {
      width: 100%;
      max-width: 400px;
    }

    .card-header {
      margin-bottom: 32px;
    }

    .card-header h2 {
      font-size: 1.8rem;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 6px;
    }

    .card-header p {
      color: var(--text-secondary);
      font-size: 0.933rem;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 6px;
      font-weight: 500;
      font-size: 0.867rem;
      color: var(--text);
    }

    .input-wrapper {
      display: flex;
      align-items: center;
      background: var(--surface);
      border: 2px solid var(--border);
      border-radius: var(--radius);
      padding: 0 14px;
      transition: var(--transition);
    }

    .input-wrapper:focus-within {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
    }

    .input-wrapper i {
      color: var(--text-muted);
      font-size: 1.1rem;
      margin-right: 10px;
    }

    .input-wrapper input {
      flex: 1;
      border: none;
      background: none;
      padding: 12px 0;
      font-size: 0.933rem;
      color: var(--text);
    }

    .input-wrapper input::placeholder {
      color: var(--text-muted);
    }

    .error-msg {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: var(--radius-sm);
      color: var(--danger);
      font-size: 0.867rem;
      margin-bottom: 16px;
    }

    .login-btn {
      width: 100%;
      padding: 14px;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white;
      border: none;
      border-radius: var(--radius);
      font-size: 1rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 20px;
    }

    .login-btn:hover:not(:disabled) {
      box-shadow: 0 6px 20px rgba(13, 148, 136, 0.35);
      transform: translateY(-1px);
    }

    .login-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .hint {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 12px;
      background: var(--primary-50);
      border-radius: var(--radius-sm);
      font-size: 0.82rem;
      color: var(--text-secondary);
    }

    .hint i {
      color: var(--primary);
    }

    @media (max-width: 768px) {
      .login-page {
        flex-direction: column;
      }
      .login-left {
        padding: 40px 30px;
        min-height: auto;
      }
      .features { display: none; }
      .login-right {
        padding: 30px 20px;
      }
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  loading = false;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private router: Router
  ) {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onLogin() {
    this.error = '';
    if (!this.username || !this.password) {
      this.error = 'Please enter both username and password';
      return;
    }
    this.loading = true;
    this.api.login(this.username, this.password).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.authenticated) {
          this.auth.login(res);
          this.router.navigate(['/dashboard']);
        } else {
          this.error = res.message || 'Invalid credentials';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Login failed. Is the backend running?';
      }
    });
  }
}
