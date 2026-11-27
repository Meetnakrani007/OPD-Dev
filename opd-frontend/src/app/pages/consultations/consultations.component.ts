import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService, Appointment, Consultation, Patient } from '../../services/api.service';

@Component({
  selector: 'app-consultations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="back-bar">
      <button class="btn-back" (click)="goBack()">
        <i class="ri-arrow-left-line"></i> Back
      </button>
    </div>
    <div class="grid-layout">
      <!-- Left: Doctor Consultation Form -->
      <section class="panel">
        <h2>Doctor Consultation</h2>
        <p class="muted">Enter vitals & notes to mark consultation complete</p>

        <div class="alert ok" *ngIf="successMsg()">{{ successMsg() }}</div>
        <div class="alert err" *ngIf="errorMsg()">{{ errorMsg() }}</div>

        <form (ngSubmit)="saveConsultation()" class="stack">
          <label>
            <span>Scheduled Appointment *</span>
            <select [(ngModel)]="form.appointmentId" name="appointmentId" required>
              <option [ngValue]="null">-- Select Appointment --</option>
              <option *ngFor="let a of pendingAppointments()" [ngValue]="a.id">
                #{{ a.id }} • {{ a.patient.name }} ({{ a.doctorName }})
              </option>
            </select>
          </label>

          <div class="two-col">
            <label>
              <span>Blood Pressure (BP) *</span>
              <input type="text" [(ngModel)]="form.bp" name="bp" placeholder="120/80 mmHg" required>
            </label>
            <label>
              <span>Temperature *</span>
              <input type="text" [(ngModel)]="form.temperature" name="temperature" placeholder="98.6 °F" required>
            </label>
          </div>

          <label>
            <span>Pulse (Optional)</span>
            <input type="text" [(ngModel)]="form.pulse" name="pulse" placeholder="74 bpm">
          </label>

          <label>
            <span>Clinical Notes & Prescription *</span>
            <textarea [(ngModel)]="form.notes" name="notes" rows="4" placeholder="Symptoms, diagnosis, medicines..." required></textarea>
          </label>

          <button type="submit" class="btn-indigo" [disabled]="submitting() || pendingAppointments().length === 0">
            {{ submitting() ? 'Saving...' : 'Complete Consultation' }}
          </button>

          <p class="muted" *ngIf="pendingAppointments().length === 0">
            No pending appointments. Book one in the Appointments tab.
          </p>
        </form>
      </section>

      <!-- Right: Completed Consultations -->
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2>Completed Consultations ({{ consultations().length }})</h2>
            <p class="muted">Filter completed summaries by patient</p>
          </div>
          <select [(ngModel)]="filterPatientId" (ngModelChange)="loadConsultations()" class="filter-select">
            <option [ngValue]="null">All Patients</option>
            <option *ngFor="let p of patients()" [ngValue]="p.id">{{ p.name }}</option>
          </select>
        </div>

        <div class="history-list">
          <div class="history-card" *ngFor="let c of consultations()">
            <div class="history-row">
              <strong>{{ c.appointment.patient.name }}</strong>
              <span class="tag">{{ c.appointment.doctorName }}</span>
              <span class="small-date">{{ c.completedAt | date:'short' }}</span>
            </div>
            <div class="vitals">
              <span>BP: <b>{{ c.bp }}</b></span>
              <span>Temp: <b>{{ c.temperature }}</b></span>
              <span *ngIf="c.pulse">Pulse: <b>{{ c.pulse }}</b></span>
            </div>
            <p class="notes">{{ c.notes }}</p>
          </div>

          <p class="empty" *ngIf="consultations().length === 0">No completed consultations found.</p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .grid-layout {
      display: grid;
      grid-template-columns: 380px 1fr;
      gap: 20px;
      align-items: start;
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
    }
    h2 { font-size: 17px; font-weight: 700; margin-bottom: 2px; }
    .muted { color: var(--text-muted); font-size: 13px; margin-bottom: 14px; }

    .stack { display: flex; flex-direction: column; gap: 12px; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    label { display: flex; flex-direction: column; gap: 4px; }
    label span { font-size: 12.5px; font-weight: 600; color: var(--text-muted); }
    input, select, textarea {
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 7px;
      background: var(--bg);
      color: var(--text);
    }
    input:focus, select:focus, textarea:focus { outline: 2px solid var(--indigo-soft); border-color: var(--indigo); background: #fff; }

    .btn-indigo {
      padding: 10px 16px;
      background: var(--indigo);
      color: #fff;
      border: none;
      border-radius: 7px;
      font-weight: 600;
    }
    .btn-indigo:hover:not(:disabled) { background: var(--indigo-hover); }
    .btn-indigo:disabled { opacity: 0.6; cursor: not-allowed; }

    .panel-head {
      display: flex; justify-content: space-between; align-items: center;
      gap: 12px; flex-wrap: wrap; margin-bottom: 14px;
    }
    .panel-head .muted { margin-bottom: 0; }
    .filter-select { width: 200px; }

    .history-list { display: flex; flex-direction: column; gap: 10px; max-height: 540px; overflow-y: auto; }
    .history-card { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 14px; }
    .history-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .tag { background: var(--indigo-soft); color: var(--indigo); font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; }
    .small-date { font-size: 12px; color: var(--text-muted); margin-left: auto; }
    .vitals { display: flex; gap: 16px; font-size: 13px; color: var(--text-muted); margin-bottom: 6px; }
    .notes { font-size: 14px; color: var(--text); }

    .alert { padding: 9px 12px; border-radius: 7px; font-size: 13px; font-weight: 500; margin-bottom: 12px; }
    .alert.ok { background: var(--green-soft); color: var(--green); }
    .alert.err { background: var(--red-soft); color: var(--red); }
    .empty { text-align: center; color: var(--text-muted); padding: 28px 0; font-size: 14px; }

    @media (max-width: 860px) {
      .grid-layout { grid-template-columns: 1fr; }
      .filter-select { width: 100%; }
    }
  `]
})
export class ConsultationsComponent implements OnInit {
  pendingAppointments = signal<Appointment[]>([]);
  consultations = signal<Consultation[]>([]);
  patients = signal<Patient[]>([]);
  submitting = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  filterPatientId: number | null = null;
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

  constructor(private api: ApiService, private route: ActivatedRoute, private location: Location) {}

  goBack() {
    this.location.back();
  }

  ngOnInit() {
    this.api.getPatients().subscribe((ps) => this.patients.set(ps));
    this.loadPendingAppointments();
    this.loadConsultations();

    const qAppId = this.route.snapshot.queryParamMap.get('appointmentId');
    if (qAppId) {
      this.form.appointmentId = Number(qAppId);
    }
  }

  loadPendingAppointments() {
    this.api.getAppointments().subscribe((as) => {
      this.pendingAppointments.set(as.filter((a) => a.status === 'SCHEDULED'));
    });
  }

  loadConsultations() {
    const obs = this.filterPatientId
      ? this.api.getPatientConsultations(this.filterPatientId)
      : this.api.getConsultations();
    obs.subscribe({
      next: (data) => this.consultations.set(data),
      error: () => this.errorMsg.set('Could not load consultations.')
    });
  }

  saveConsultation() {
    this.errorMsg.set('');
    this.successMsg.set('');
    if (!this.form.appointmentId || !this.form.bp.trim() || !this.form.temperature.trim() || !this.form.notes.trim()) {
      this.errorMsg.set('Please select an appointment and enter BP, temperature, and notes.');
      return;
    }

    this.submitting.set(true);
    this.api.saveConsultation(this.form).subscribe({
      next: () => {
        this.submitting.set(false);
        this.successMsg.set('Consultation saved & appointment marked COMPLETED!');
        this.form = { appointmentId: null, bp: '120/80 mmHg', temperature: '98.6 °F', pulse: '74 bpm', notes: '' };
        this.loadPendingAppointments();
        this.loadConsultations();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err.error?.message || 'Failed to save consultation.');
      }
    });
  }
}
