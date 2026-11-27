import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, Patient, Appointment } from '../../services/api.service';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="appointments-page">
      <div class="page-header">
        <div>
          <h1>OPD Appointment Booking</h1>
          <p>Schedule patient visits and manage today's consultation queue</p>
        </div>
      </div>

      <div class="toast success" *ngIf="successMsg">
        <i class="ri-checkbox-circle-line"></i> {{ successMsg }}
      </div>
      <div class="toast error" *ngIf="errorMsg">
        <i class="ri-error-warning-line"></i> {{ errorMsg }}
      </div>

      <!-- Book Appointment Card -->
      <div class="card form-card">
        <h2><i class="ri-calendar-event-line"></i> Book New Appointment</h2>
        <form (ngSubmit)="bookAppointment()" class="form-grid">
          <div class="form-group">
            <label>Select Patient *</label>
            <select [(ngModel)]="form.patientId" name="patientId" required>
              <option [ngValue]="null">-- Choose Patient --</option>
              <option *ngFor="let p of patients" [ngValue]="p.id">
                {{ p.name }} ({{ p.phone }})
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Doctor *</label>
            <select [(ngModel)]="form.doctorName" name="doctorName" required>
              <option value="Dr. Aarav Mehta">Dr. Aarav Mehta</option>
              <option value="Dr. Sneha Kapoor">Dr. Sneha Kapoor</option>
              <option value="Dr. Vikram Joshi">Dr. Vikram Joshi</option>
              <option value="Dr. Priya Nair">Dr. Priya Nair</option>
            </select>
          </div>

          <div class="form-group">
            <label>Department</label>
            <select [(ngModel)]="form.department" name="department">
              <option value="General Medicine">General Medicine</option>
              <option value="ENT">ENT</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Pediatrics">Pediatrics</option>
            </select>
          </div>

          <div class="form-group">
            <label>Date & Time *</label>
            <input type="datetime-local" [(ngModel)]="form.appointmentTime" name="appointmentTime" required>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-primary" [disabled]="submitting">
              <i class="ri-calendar-check-line"></i> {{ submitting ? 'Booking...' : 'Book Appointment' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Appointment Queue -->
      <div class="card">
        <div class="card-toolbar">
          <div class="tabs">
            <button class="tab-btn" [class.active]="viewMode === 'today'" (click)="switchView('today')">
              <i class="ri-sun-line"></i> Today's Appointments
            </button>
            <button class="tab-btn" [class.active]="viewMode === 'all'" (click)="switchView('all')">
              <i class="ri-list-check"></i> All Appointments
            </button>
          </div>
          <span class="count-pill">{{ appointments.length }} Records</span>
        </div>

        <div class="table-wrapper">
          <table *ngIf="appointments.length > 0">
            <thead>
              <tr>
                <th>Time</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let a of appointments">
                <td class="time-col">
                  <strong>{{ a.appointmentTime | date:'shortTime' }}</strong>
                  <span>{{ a.appointmentTime | date:'mediumDate' }}</span>
                </td>
                <td>
                  <div class="patient-cell">
                    <div class="avatar">{{ a.patient.name.charAt(0).toUpperCase() }}</div>
                    <div>
                      <div class="name">{{ a.patient.name }}</div>
                      <div class="sub">{{ a.patient.gender }}, {{ a.patient.age }} yrs</div>
                    </div>
                  </div>
                </td>
                <td>{{ a.doctorName }}</td>
                <td><span class="dept-pill">{{ a.department }}</span></td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-success': a.status === 'COMPLETED',
                    'badge-warning': a.status === 'SCHEDULED',
                    'badge-danger': a.status === 'CANCELLED'
                  }">{{ a.status }}</span>
                </td>
                <td>
                  <div class="row-actions" *ngIf="a.status === 'SCHEDULED'">
                    <button class="btn-sm primary" (click)="startConsultation(a)">
                      <i class="ri-stethoscope-line"></i> Consult
                    </button>
                    <button class="btn-sm danger" (click)="cancelAppointment(a)">
                      <i class="ri-close-circle-line"></i> Cancel
                    </button>
                  </div>
                  <span class="done-text" *ngIf="a.status !== 'SCHEDULED'">—</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="empty-state" *ngIf="appointments.length === 0">
            <i class="ri-calendar-line"></i>
            <p>No appointments found for this view.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .appointments-page { max-width: 1200px; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; }
    .page-header p { color: var(--text-secondary); font-size: 0.9rem; }

    .toast {
      display: flex; align-items: center; gap: 10px;
      padding: 12px 18px; border-radius: var(--radius);
      margin-bottom: 20px; font-weight: 500; font-size: 0.9rem;
    }
    .toast.success { background: rgba(34, 197, 94, 0.12); color: #15803d; border: 1px solid rgba(34, 197, 94, 0.25); }
    .toast.error { background: rgba(239, 68, 68, 0.12); color: #b91c1c; border: 1px solid rgba(239, 68, 68, 0.25); }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      margin-bottom: 24px;
      overflow: hidden;
    }

    .form-card { padding: 24px; }
    .form-card h2 {
      font-size: 1.1rem; font-weight: 600; margin-bottom: 18px;
      display: flex; align-items: center; gap: 8px; color: var(--primary-dark);
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      align-items: end;
    }

    .form-group label {
      display: block; font-size: 0.82rem; font-weight: 600;
      color: var(--text-secondary); margin-bottom: 6px;
    }
    .form-group input, .form-group select {
      width: 100%; padding: 10px 14px;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg); color: var(--text);
    }
    .form-group input:focus, .form-group select:focus {
      border-color: var(--primary); background: white;
    }

    .btn-primary {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 11px 20px;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white; border-radius: var(--radius);
      font-weight: 600; font-size: 0.9rem; width: 100%; justify-content: center;
    }
    .btn-primary:hover:not(:disabled) {
      box-shadow: 0 4px 14px rgba(13, 148, 136, 0.35);
      transform: translateY(-1px);
    }

    .card-toolbar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 16px 24px; border-bottom: 1px solid var(--border);
      gap: 12px; flex-wrap: wrap;
    }

    .tabs { display: flex; gap: 8px; }
    .tab-btn {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 8px 16px; border-radius: var(--radius-sm);
      background: var(--bg); color: var(--text-secondary);
      font-weight: 600; font-size: 0.85rem;
    }
    .tab-btn.active {
      background: var(--primary); color: white;
    }

    .count-pill {
      padding: 6px 14px; background: var(--primary-50);
      color: var(--primary-dark); border-radius: 999px;
      font-weight: 600; font-size: 0.82rem;
    }

    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th {
      text-align: left; padding: 12px 20px;
      font-size: 0.78rem; font-weight: 600; text-transform: uppercase;
      color: var(--text-secondary); background: var(--surface-hover);
    }
    td { padding: 14px 20px; border-top: 1px solid var(--border); font-size: 0.92rem; }
    tr:hover td { background: var(--surface-hover); }

    .time-col { display: flex; flex-direction: column; }
    .time-col span { font-size: 0.75rem; color: var(--text-muted); }

    .patient-cell { display: flex; align-items: center; gap: 10px; }
    .avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: var(--primary-100); color: var(--primary-dark);
      display: flex; align-items: center; justify-content: center; font-weight: 700;
    }
    .name { font-weight: 600; }
    .sub { font-size: 0.76rem; color: var(--text-muted); }

    .dept-pill {
      padding: 3px 10px; border-radius: 999px;
      background: var(--surface-hover); color: var(--text-secondary);
      font-size: 0.8rem; font-weight: 500;
    }

    .badge {
      display: inline-flex; padding: 4px 12px; border-radius: 999px;
      font-size: 0.75rem; font-weight: 600; text-transform: uppercase;
    }
    .badge-success { background: rgba(34, 197, 94, 0.1); color: #16a34a; }
    .badge-warning { background: rgba(234, 179, 8, 0.1); color: #ca8a04; }
    .badge-danger { background: rgba(239, 68, 68, 0.1); color: #dc2626; }

    .row-actions { display: flex; gap: 8px; }
    .btn-sm {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 12px; border-radius: var(--radius-sm);
      font-size: 0.8rem; font-weight: 600;
    }
    .btn-sm.primary { background: var(--primary); color: white; }
    .btn-sm.primary:hover { background: var(--primary-dark); }
    .btn-sm.danger { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
    .btn-sm.danger:hover { background: rgba(239, 68, 68, 0.2); }
    .done-text { color: var(--text-muted); }

    .empty-state { padding: 48px 24px; text-align: center; color: var(--text-muted); }
    .empty-state i { font-size: 2.4rem; display: block; margin-bottom: 10px; }
  `]
})
export class AppointmentsComponent implements OnInit {
  patients: Patient[] = [];
  appointments: Appointment[] = [];
  viewMode: 'today' | 'all' = 'today';

  submitting = false;
  successMsg = '';
  errorMsg = '';

  form: {
    patientId: number | null;
    doctorName: string;
    department: string;
    appointmentTime: string;
  } = {
    patientId: null,
    doctorName: 'Dr. Aarav Mehta',
    department: 'General Medicine',
    appointmentTime: ''
  };

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.setDefaultDateTime();
    this.api.getPatients().subscribe((ps) => {
      this.patients = ps;
      const qId = this.route.snapshot.queryParamMap.get('patientId');
      if (qId) {
        this.form.patientId = Number(qId);
      }
    });
    this.loadAppointments();
  }

  setDefaultDateTime() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    this.form.appointmentTime = now.toISOString().slice(0, 16);
  }

  switchView(mode: 'today' | 'all') {
    this.viewMode = mode;
    this.loadAppointments();
  }

  loadAppointments() {
    const obs =
      this.viewMode === 'today'
        ? this.api.getTodayAppointments()
        : this.api.getAppointments();
    obs.subscribe({
      next: (data) => (this.appointments = data),
      error: () => (this.errorMsg = 'Failed to load appointments.')
    });
  }

  bookAppointment() {
    this.errorMsg = '';
    this.successMsg = '';
    if (!this.form.patientId) {
      this.errorMsg = 'Please select a patient.';
      return;
    }
    this.submitting = true;
    this.api.bookAppointment(this.form).subscribe({
      next: (saved) => {
        this.submitting = false;
        this.successMsg = `Appointment booked for ${saved.patient.name} with ${saved.doctorName}!`;
        this.loadAppointments();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMsg = err.error?.message || 'Error booking appointment.';
      }
    });
  }

  startConsultation(a: Appointment) {
    this.router.navigate(['/consultations'], { queryParams: { appointmentId: a.id } });
  }

  cancelAppointment(a: Appointment) {
    if (!a.id) return;
    this.api.updateAppointmentStatus(a.id, 'CANCELLED').subscribe({
      next: () => {
        this.successMsg = 'Appointment cancelled.';
        this.loadAppointments();
      }
    });
  }
}
