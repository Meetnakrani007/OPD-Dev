import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Sidebar -->
    <aside class="sidebar" [class.collapsed]="sidebarCollapsed">
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-icon"><i class="ri-heart-pulse-line"></i></span>
          <span class="logo-text" *ngIf="!sidebarCollapsed">OPD System</span>
        </div>
        <button class="toggle-btn" (click)="sidebarCollapsed = !sidebarCollapsed">
          <i [class]="sidebarCollapsed ? 'ri-menu-unfold-line' : 'ri-menu-fold-line'"></i>
        </button>
      </div>

      <nav class="sidebar-nav">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <i class="ri-dashboard-3-line"></i>
          <span *ngIf="!sidebarCollapsed">Dashboard</span>
        </a>
        <a routerLink="/patients" routerLinkActive="active" class="nav-item">
          <i class="ri-user-heart-line"></i>
          <span *ngIf="!sidebarCollapsed">Patients</span>
        </a>
        <a routerLink="/appointments" routerLinkActive="active" class="nav-item">
          <i class="ri-calendar-check-line"></i>
          <span *ngIf="!sidebarCollapsed">Appointments</span>
        </a>
        <a routerLink="/consultations" routerLinkActive="active" class="nav-item">
          <i class="ri-stethoscope-line"></i>
          <span *ngIf="!sidebarCollapsed">Consultations</span>
        </a>
      </nav>

      <div class="sidebar-footer" *ngIf="!sidebarCollapsed">
        <div class="user-info">
          <div class="avatar"><i class="ri-user-3-line"></i></div>
          <div class="user-details">
            <span class="user-name">{{ user?.name || 'Doctor' }}</span>
            <span class="user-role">{{ user?.role || 'Physician' }}</span>
          </div>
        </div>
        <button class="logout-btn" (click)="logout()">
          <i class="ri-logout-box-r-line"></i>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content" [class.expanded]="sidebarCollapsed">
      <header class="top-bar">
        <div class="breadcrumb">
          <i class="ri-hospital-line"></i>
          <span>OPD Management</span>
        </div>
        <div class="top-actions">
          <span class="status-badge online">
            <span class="dot"></span>
            System Active
          </span>
        </div>
      </header>
      <div class="page-content">
        <router-outlet />
      </div>
    </main>
  `,
  styles: [`
    :host {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: var(--sidebar-width);
      background: var(--glass-bg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-right: 1px solid var(--glass-border);
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      z-index: 100;
      transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .sidebar.collapsed {
      width: 72px;
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 16px;
      border-bottom: 1px solid var(--border);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .logo-icon {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white;
      border-radius: var(--radius);
      font-size: 1.3rem;
      flex-shrink: 0;
    }

    .logo-text {
      font-weight: 700;
      font-size: 1.1rem;
      color: var(--text);
      white-space: nowrap;
    }

    .toggle-btn {
      background: none;
      color: var(--text-secondary);
      font-size: 1.2rem;
      padding: 6px;
      border-radius: var(--radius-sm);
    }

    .toggle-btn:hover {
      background: var(--surface-hover);
      color: var(--text);
    }

    .sidebar-nav {
      flex: 1;
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: var(--radius);
      color: var(--text-secondary);
      font-weight: 500;
      font-size: 0.933rem;
      text-decoration: none;
      transition: var(--transition);
      white-space: nowrap;
      overflow: hidden;
    }

    .nav-item i {
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .nav-item:hover {
      background: var(--primary-50);
      color: var(--primary);
    }

    .nav-item.active {
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white;
      box-shadow: 0 4px 12px rgba(13, 148, 136, 0.3);
    }

    .sidebar-footer {
      padding: 16px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .avatar {
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--primary-100);
      color: var(--primary);
      border-radius: 50%;
      font-size: 1.1rem;
    }

    .user-details {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-weight: 600;
      font-size: 0.85rem;
      color: var(--text);
    }

    .user-role {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .logout-btn {
      background: none;
      color: var(--text-muted);
      font-size: 1.15rem;
      padding: 8px;
      border-radius: var(--radius-sm);
    }

    .logout-btn:hover {
      background: rgba(239, 68, 68, 0.1);
      color: var(--danger);
    }

    .main-content {
      margin-left: var(--sidebar-width);
      flex: 1;
      transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .main-content.expanded {
      margin-left: 72px;
    }

    .top-bar {
      height: var(--header-height);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 32px;
      background: var(--glass-bg);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--glass-border);
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .breadcrumb i {
      color: var(--primary);
      font-size: 1.2rem;
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .status-badge.online {
      background: rgba(34, 197, 94, 0.1);
      color: #16a34a;
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: currentColor;
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    .page-content {
      flex: 1;
      padding: 28px 32px;
    }

    @media (max-width: 768px) {
      .sidebar {
        width: 72px;
      }
      .sidebar .logo-text,
      .sidebar .nav-item span,
      .sidebar-footer {
        display: none;
      }
      .main-content {
        margin-left: 72px;
      }
      .page-content {
        padding: 20px 16px;
      }
    }
  `]
})
export class LayoutComponent {
  sidebarCollapsed = false;
  user: any;

  constructor(private auth: AuthService, private router: Router) {
    this.user = this.auth.getUser();
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
    }
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
