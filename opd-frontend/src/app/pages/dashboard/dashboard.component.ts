import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService, Patient, Appointment, Consultation } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard">
      <div class="welcome-banner">
        <div class="welcome-text">
          <h1>Welcome back, {{ user?.name || 'Doctor' }} 👋</h1>
          <p>Here's your OPD overview for today, {{ todayStr }}</p>
        </div>
        <div class="quick-actions">
          <a routerLink="/patients" class="action-btn primary">
            <i class="ri-user-add-line"></i> New Patient
          </a>
          <a routerLink="/appointments" class="action-btn secondary">
            <i class="ri-calendar-check-line"></i> Book Appointment
          </a>
        </div>
      </div>

      <!-- Stat Cards -->
      <div class="stats-grid">
        <div class="stat-card" style="--accent-color: #0d9488;">
          <div class="stat-icon"><i class="ri-user-heart-line"></i></div>
          <div class="stat-info">
            <span class="stat-value">{{ totalPatients }}</span>
            <span class="stat-label">Total Patients</span>
          </div>
        </div>
        <div class="stat-card" style="--accent-color: #3b82f6;">
          <div class="stat-icon"><i class="ri-calendar-todo-line"></i></div>
          <div class="stat-info">
            <span class="stat-value">{{ todayAppointments }}</span>
            <span class="stat-label">Today's Appointments</span>
          </div>
        </div>
        <div class="stat-card" style="--accent-color: #22c55e;">
          <div class="stat-icon"><i class="ri-check-double-line"></i></div>
          <div class="stat-info">
            <span class="stat-value">{{ completedToday }}</span>
            <span class="stat-label">Completed Today</span>
          </div>
        </div>
        <div class="stat-card" style="--accent-color: #f97316;">
          <div class="stat-icon"><i class="ri-time-line"></i></div>
          <div class="stat-info">
            <span class="stat-value">{{ pendingToday }}</span>
            <span class="stat-label">Pending Today</span>
          </div>
        </div>
      </div>

      <!-- Today's Appointments Table -->
      <div class="card">
        <div class="card-header-row">
          <h2><i class="ri-calendar-line"></i> Today's Appointments</h2>
          <a routerLink="/appointments" class="view-all">View All <i class="ri-arrow-right-s-line"></i></a>
        </div>
        <div class="table-wrapper">
          <table *ngIf="appointments.length > 0">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Time</th>
                <th>Department</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let a of appointments">
                <td class="patient-cell">
                  <div class="patient-avatar">{{ a.patient.name.charAt(0) }}</div>
                  {{ a.patient.name }}
                </td>
                <td>{{ a.doctorName }}</td>
                <td>{{ a.appointmentTime | date:'shortTime' }}</td>
                <td>{{ a.department }}</td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-success': a.status === 'COMPLETED',
                    'badge-warning': a.status === 'SCHEDULED',
                    'badge-danger': a.status === 'CANCELLED'
                  }">{{ a.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="empty-state" *ngIf="appointments.length === 0">
            <i class="ri-calendar-line"></i>
            <p>No appointments scheduled for today</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1200px; }

    .welcome-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 28px 32px;
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
      border-radius: var(--radius-lg);
      color: white;
      margin-bottom: 28px;
    }

    .welcome-text h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 4px;
    }

    .welcome-text p {
      opacity: 0.85;
      font-size: 0.933rem;
    }

    .quick-actions {
      display: flex;
      gap: 10px;
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      border-radius: var(--radius);
      font-weight: 600;
      font-size: 0.867rem;
      text-decoration: none;
      transition: var(--transition);
    }

    .action-btn.primary {
      background: white;
      color: var(--primary-dark);
    }

    .action-btn.secondary {
      background: rgba(255, 255, 255, 0.15);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .action-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 20px;
      margin-bottom: 28px;
    }

    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      transition: var(--transition);
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--glass-shadow);
    }

    .stat-icon {
      width: 52px;
      height: 52px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: color-mix(in srgb, var(--accent-color) 10%, transparent);
      color: var(--accent-color);
      border-radius: var(--radius);
      font-size: 1.5rem;
    }

    .stat-info {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text);
      line-height: 1.2;
    }

    .stat-label {
      font-size: 0.82rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .card-header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--border);
    }

    .card-header-row h2 {
      font-size: 1.1rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .card-header-row h2 i {
      color: var(--primary);
    }

    .view-all {
      font-size: 0.867rem;
      font-weight: 500;
      color: var(--primary);
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .table-wrapper {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th {
      text-align: left;
      padding: 12px 20px;
      font-weight: 600;
      font-size: 0.8rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      background: var(--surface-hover);
    }

    td {
      padding: 14px 20px;
      font-size: 0.933rem;
      border-top: 1px solid var(--border);
    }

    tr:hover td {
      background: var(--surface-hover);
    }

    .patient-cell {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 500;
    }

    .patient-avatar {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--primary-100);
      color: var(--primary);
      border-radius: 50%;
      font-weight: 600;
      font-size: 0.85rem;
    }

    .badge {
      display: inline-flex;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .badge-success {
      background: rgba(34, 197, 94, 0.1);
      color: #16a34a;
    }

    .badge-warning {
      background: rgba(234, 179, 8, 0.1);
      color: #ca8a04;
    }

    .badge-danger {
      background: rgba(239, 68, 68, 0.1);
      color: #dc2626;
    }

    .empty-state {
      padding: 48px 24px;
      text-align: center;
      color: var(--text-muted);
    }

    .empty-state i {
      font-size: 2.5rem;
      margin-bottom: 12px;
      display: block;
    }

    @media (max-width: 768px) {
      .welcome-banner {
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
      }
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  user: any;
  todayStr = '';
  totalPatients = 0;
  todayAppointments = 0;
  completedToday = 0;
  pendingToday = 0;
  appointments: Appointment[] = [];

  constructor(private api: ApiService, private auth: AuthService) {
    this.user = this.auth.getUser();
    this.todayStr = new Date().toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  ngOnInit() {
    this.api.getPatients().subscribe(ps => this.totalPatients = ps.length);
    this.api.getTodayAppointments().subscribe(as => {
      this.appointments = as;
      this.todayAppointments = as.length;
      this.completedToday = as.filter(a => a.status === 'COMPLETED').length;
      this.pendingToday = as.filter(a => a.status === 'SCHEDULED').length;
    });
  }
}
