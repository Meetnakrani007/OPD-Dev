import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  template: `
    <div class="app-shell">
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

          <div class="staff-chip">
            <span class="dot"></span>
            <span>{{ activeDoctor() }}</span>
          </div>
        </div>
      </header>

      <main class="container">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .app-shell { min-height: 100vh; display: flex; flex-direction: column; }

    .topbar {
      background: var(--surface);
      border-bottom: 2px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .topbar-inner {
      max-width: 1140px;
      margin: 0 auto;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-badge {
      background: var(--indigo);
      color: #fff;
      font-weight: 800;
      font-size: 13px;
      padding: 8px 10px;
      border-radius: 8px;
      letter-spacing: 0.5px;
    }
    .brand-title { font-weight: 700; font-size: 16px; color: var(--text); }
    .brand-sub { font-size: 11px; color: var(--text-muted); }

    .nav-pills {
      display: flex;
      gap: 8px;
      background: var(--surface-alt);
      padding: 5px;
      border-radius: 10px;
      border: 1px solid var(--border);
    }

    .nav-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      border-radius: 7px;
      text-decoration: none;
      color: var(--text-muted);
      font-weight: 600;
      font-size: 13.5px;
      transition: 0.15s ease;
    }
    .nav-pill:hover { color: var(--text); }
    .nav-pill.active {
      background: var(--indigo);
      color: #fff;
    }

    .staff-chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 999px;
      background: var(--indigo-soft);
      color: var(--indigo);
      font-size: 12.5px;
      font-weight: 600;
    }
    .dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #16a34a;
    }

    .container {
      width: 100%;
      max-width: 1140px;
      margin: 24px auto;
      padding: 0 20px;
      flex: 1;
    }

    @media (max-width: 720px) {
      .topbar-inner { justify-content: center; }
      .nav-pills { width: 100%; justify-content: center; flex-wrap: wrap; }
      .staff-chip { display: none; }
    }
  `]
})
export class App {
  activeDoctor = signal('Dr. Aarav Mehta (OPD)');
}
