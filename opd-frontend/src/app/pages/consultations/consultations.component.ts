import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService, Appointment, Consultation, Patient } from '../../services/api.service';

@Component({
  selector: 'app-consultations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="consultations-page">
      <div class="page-header">
        <div>
          <h1>Doctor Consultation Summary</h1>
          <p>Record patient vitals, clinical notes, and view completed consultation history</p>
        </div>
      </div>

      <div class="toast success" *ngIf="successMsg">
        <i class="ri-checkbox-circle-line"></i> {{ successMsg }}
      </div>
      <div class="toast error" *ngIf="errorMsg">
        <i class="ri-error-warning-line"></i> {{ errorMsg }}
      </div>

      <div class="split-layout">
        <!-- Consultation Entry Form -->
        <div class="card form-card">
          <h2><i class="ri-stethoscope-line"></i> New Consultation Entry</h2>

          <form (ngSubmit)="saveConsultation()" class="consult-form">
            <div class="form-group">
              <label>Pending Appointment *</label>
              <select [(ngModel)]="form.appointmentId" name="appointmentId" required>
                <option [ngValue]="null">-- Select Scheduled Appointment --</option>
                <option *ngFor="let a of pendingAppointments" [ngValue]="a.id">
                  #{{ a.id }} • {{ a.patient.name }} ({{ a.doctorName }} - {{ a.appointmentTime | date:'shortTime' }})
                </option>
              </select>
            </div>

            <div class="vitals-grid">
              <div class="form-group">
                <label>Blood Pressure (BP) *</label>
                <input type="text" [(ngModel)]="form.bp" name="bp" placeholder="e.g. 120/80 mmHg" required>
              </div>
              <div class="form-group">
                <label>Temperature *</label>
                <input type="text" [(ngModel)]="form.temperature" name="temperature" placeholder="e.g. 98.6 °F" required>
              </div>
              <div class="form-group">
                <label>Pulse Rate</label>
                <input type="text" [(ngModel)]="form.pulse" name="pulse" placeholder="e.g. 74 bpm">
              </div>
            </div>

            <div class="form-group">
              <label>Clinical Notes & Prescription *</label>
              <textarea
                [(ngModel)]="form.notes"
                name="notes"
                rows="4"
                placeholder="Enter symptoms, diagnosis, and prescribed medication..."
                required
              ></textarea>
            </div>

            <button type="submit" class="btn-primary" [disabled]="submitting || pendingAppointments.length === 0">
              <i class="ri-check-double-line"></i>
              {{ submitting ? 'Completing...' : 'Save & Mark Consultation Complete' }}
            </button>

            <p class="hint-text" *ngIf="pendingAppointments.length === 0">
              <i class="ri-information-line"></i> All appointments are completed! Book a new appointment to record a consultation.
            </p>
          </form>
        </div>

        <!-- Completed Consultations History -->
        <div class="card history-card">
          <div class="card-toolbar">
            <h2><i class="ri-file-list-3-line"></i> Completed Consultations</h2>
            <select [(ngModel)]="filterPatientId" (ngModelChange)="loadConsultations()" class="filter-select">
              <option [ngValue]="null">All Patients</option>
              <option *ngFor="let p of patients" [ngValue]="p.id">{{ p.name }}</option>
            </select>
          </div>

          <div class="history-list">
            <div class="history-item" *ngFor="let c of consultations">
              <div class="history-header">
                <div class="patient-badge">
                  <div class="avatar">{{ c.appointment.patient.name.charAt(0).toUpperCase() }}</div>
                  <div>
                    <strong>{{ c.appointment.patient.name }}</strong>
                    <span>{{ c.appointment.doctorName }} • {{ c.appointment.department }}</span>
                  </div>
                </div>
                <span class="time-stamp">{{ c.completedAt | date:'short' }}</span>
              </div>

              <div class="vitals-pills">
                <span class="vital-pill"><i class="ri-heart-pulse-line"></i> {{ c.bp }}</span>
                <span class="vital-pill"><i class="ri-temp-hot-line"></i> {{ c.temperature }}</span>
                <span class="vital-pill" *ngIf="c.pulse"><i class="ri-pulse-line"></i> {{ c.pulse }}</span>
              </div>

              <p class="notes-text">{{ c.notes }}</p>
            </div>

            <div class="empty-state" *ngIf="consultations.length === 0">
              <i class="ri-file-text-line"></i>
              <p>No completed consultations found.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .consultations-page { max-width: 1200px; }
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

    .split-layout {
      display: grid;
      grid-template-columns: 1fr 1.1fr;
      gap: 24px;
      align-items: start;
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .form-card { padding: 24px; }
    .form-card h2, .card-toolbar h2 {
      font-size: 1.1rem; font-weight: 600;
      display: flex; align-items: center; gap: 8px;
      color: var(--primary-dark);
    }
    .form-card h2 { margin-bottom: 20px; }

    .consult-form { display: flex; flex-direction: column; gap: 16px; }
    .vitals-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }

    .form-group label {
      display: block; font-size: 0.82rem; font-weight: 600;
      color: var(--text-secondary); margin-bottom: 6px;
    }
    .form-group input, .form-group select, .form-group textarea {
      width: 100%; padding: 10px 14px;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg); color: var(--text);
    }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
      border-color: var(--primary); background: white;
    }

    .btn-primary {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 20px;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white; border-radius: var(--radius);
      font-weight: 600; font-size: 0.95rem;
    }
    .btn-primary:hover:not(:disabled) {
      box-shadow: 0 4px 14px rgba(13, 148, 136, 0.35);
      transform: translateY(-1px);
    }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

    .hint-text {
      display: flex; align-items: center; gap: 6px;
      font-size: 0.82rem; color: var(--text-secondary);
      background: var(--primary-50); padding: 10px 12px; border-radius: var(--radius-sm);
    }

    .card-toolbar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 18px 22px; border-bottom: 1px solid var(--border);
      gap: 12px; flex-wrap: wrap;
    }
    .filter-select {
      padding: 7px 12px; border: 1.5px solid var(--border);
      border-radius: var(--radius-sm); background: var(--bg); color: var(--text);
      font-size: 0.85rem; font-weight: 500;
    }

    .history-list {
      padding: 18px 22px;
      display: flex; flex-direction: column; gap: 14px;
      max-height: 600px; overflow-y: auto;
    }

    .history-item {
      padding: 16px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }

    .history-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      gap: 12px; margin-bottom: 12px;
    }
    .patient-badge { display: flex; align-items: center; gap: 10px; }
    .avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: var(--primary-100); color: var(--primary-dark);
      display: flex; align-items: center; justify-content: center; font-weight: 700;
    }
    .patient-badge div { display: flex; flex-direction: column; }
    .patient-badge span { font-size: 0.78rem; color: var(--text-secondary); }
    .time-stamp { font-size: 0.76rem; color: var(--text-muted); white-space: nowrap; }

    .vitals-pills { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
    .vital-pill {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 4px 10px; border-radius: 999px;
      background: white; border: 1px solid var(--border);
      font-size: 0.8rem; font-weight: 600; color: var(--text);
    }
    .vital-pill i { color: var(--primary); }

    .notes-text { font-size: 0.9rem; color: var(--text); line-height: 1.5; }

    .empty-state { padding: 40px 20px; text-align: center; color: var(--text-muted); }
    .empty-state i { font-size: 2.2rem; display: block; margin-bottom: 8px; }

    @media (max-width: 960px) {
      .split-layout { grid-template-columns: 1fr; }
      .vitals-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ConsultationsComponent implements OnInit {
  pendingAppointments: Appointment[] = [];
  consultations: Consultation[] = [];
  patients: Patient[] = [];
  filterPatientId: number | null = null;

  submitting = false;
  successMsg = '';
  errorMsg = '';

  form: {
    appointmentId: number | null;
    bp: string;
    temperature: string;
    pulse: string;
    notes: string;
  } = {
    appointmentId: null,
    bp: '120/80 mmHg',
    temperature: '98.6 °F',
    pulse: '74 bpm',
    notes: ''
  };

  constructor(private api: ApiService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.api.getPatients().subscribe((ps) => (this.patients = ps));
    this.loadPendingAppointments();
    this.loadConsultations();

    const qAppId = this.route.snapshot.queryParamMap.get('appointmentId');
    if (qAppId) {
      this.form.appointmentId = Number(qAppId);
    }
  }

  loadPendingAppointments() {
    this.api.getAppointments().subscribe((as) => {
      this.pendingAppointments = as.filter((a) => a.status === 'SCHEDULED');
    });
  }

  loadConsultations() {
    const obs = this.filterPatientId
      ? this.api.getPatientConsultations(this.filterPatientId)
      : this.api.getConsultations();
    obs.subscribe({
      next: (data) => (this.consultations = data),
      error: () => (this.errorMsg = 'Failed to load consultations.')
    });
  }

  saveConsultation() {
    this.errorMsg = '';
    this.successMsg = '';
    if (!this.form.appointmentId || !this.form.bp.trim() || !this.form.temperature.trim() || !this.form.notes.trim()) {
      this.errorMsg = 'Please select an appointment and fill in BP, temperature, and clinical notes.';
      return;
    }

    this.submitting = true;
    this.api.saveConsultation(this.form).subscribe({
      next: () => {
        this.submitting = false;
        this.successMsg = 'Consultation saved & appointment marked COMPLETED!';
        this.form = { appointmentId: null, bp: '120/80 mmHg', temperature: '98.6 °F', pulse: '74 bpm', notes: '' };
        this.loadPendingAppointments();
        this.loadConsultations();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMsg = err.error?.message || 'Error saving consultation.';
      }
    });
  }
}
