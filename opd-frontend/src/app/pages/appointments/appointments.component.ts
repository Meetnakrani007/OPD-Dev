import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, Patient, Appointment } from '../../services/api.service';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="back-bar">
      <button class="btn-back" (click)="goBack()">
        <i class="ri-arrow-left-line"></i> Back
      </button>
    </div>
    <div class="grid-layout">
      <!-- Left: Book Appointment Form -->
      <section class="panel">
        <h2>Book Appointment</h2>
        <p class="muted">Schedule an OPD visit for a registered patient</p>

        <div class="alert ok" *ngIf="successMsg()">{{ successMsg() }}</div>
        <div class="alert err" *ngIf="errorMsg()">{{ errorMsg() }}</div>

        <form (ngSubmit)="bookAppointment()" class="stack">
          <label>
            <span>Patient *</span>
            <select [(ngModel)]="form.patientId" name="patientId" required>
              <option [ngValue]="null">-- Choose Patient --</option>
              <option *ngFor="let p of patients()" [ngValue]="p.id">
                {{ p.name }} ({{ p.phone }})
              </option>
            </select>
          </label>

          <label>
            <span>Doctor *</span>
            <select [(ngModel)]="form.doctorName" name="doctorName" required>
              <option value="Dr. Aarav Mehta">Dr. Aarav Mehta</option>
              <option value="Dr. Sneha Kapoor">Dr. Sneha Kapoor</option>
              <option value="Dr. Vikram Joshi">Dr. Vikram Joshi</option>
              <option value="Dr. Priya Nair">Dr. Priya Nair</option>
            </select>
          </label>

          <label>
            <span>Department</span>
            <select [(ngModel)]="form.department" name="department">
              <option value="General Medicine">General Medicine</option>
              <option value="ENT">ENT</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Orthopedics">Orthopedics</option>
            </select>
          </label>

          <label>
            <span>Date & Time *</span>
            <input type="datetime-local" [(ngModel)]="form.appointmentTime" name="appointmentTime" required>
          </label>

          <button type="submit" class="btn-indigo" [disabled]="submitting()">
            {{ submitting() ? 'Booking...' : 'Book Appointment' }}
          </button>
        </form>
      </section>

      <!-- Right: Today's & All Appointments -->
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2>{{ viewMode() === 'today' ? "Today's Appointments" : 'All Appointments' }} ({{ appointments().length }})</h2>
            <p class="muted">Click Consult to record vitals & notes</p>
          </div>
          <div class="tab-group">
            <button [class.active]="viewMode() === 'today'" (click)="switchView('today')">Today</button>
            <button [class.active]="viewMode() === 'all'" (click)="switchView('all')">All</button>
          </div>
        </div>

        <div class="table-scroll">
          <table *ngIf="appointments().length > 0">
            <thead>
              <tr>
                <th>Time</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let a of appointments()">
                <td>
                  <strong>{{ a.appointmentTime | date:'shortTime' }}</strong>
                  <div class="small-date">{{ a.appointmentTime | date:'mediumDate' }}</div>
                </td>
                <td>
                  <strong>{{ a.patient.name }}</strong>
                  <div class="small-date">{{ a.department }}</div>
                </td>
                <td>{{ a.doctorName }}</td>
                <td>
                  <span class="status" [ngClass]="a.status.toLowerCase()">{{ a.status }}</span>
                </td>
                <td>
                  <div class="actions" *ngIf="a.status === 'SCHEDULED'">
                    <button class="btn-outline" (click)="startConsultation(a)">Consult</button>
                    <button class="btn-danger-lite" (click)="cancelAppointment(a)">Cancel</button>
                  </div>
                  <span class="muted" *ngIf="a.status !== 'SCHEDULED'">—</span>
                </td>
              </tr>
            </tbody>
          </table>

          <p class="empty" *ngIf="appointments().length === 0">No appointments found.</p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .grid-layout {
      display: grid;
      grid-template-columns: 340px 1fr;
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
    label { display: flex; flex-direction: column; gap: 4px; }
    label span { font-size: 12.5px; font-weight: 600; color: var(--text-muted); }
    input, select {
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 7px;
      background: var(--bg);
      color: var(--text);
    }
    input:focus, select:focus { outline: 2px solid var(--indigo-soft); border-color: var(--indigo); background: #fff; }

    .btn-indigo {
      padding: 10px 16px;
      background: var(--indigo);
      color: #fff;
      border: none;
      border-radius: 7px;
      font-weight: 600;
      margin-top: 4px;
    }
    .btn-indigo:hover:not(:disabled) { background: var(--indigo-hover); }
    .btn-indigo:disabled { opacity: 0.6; cursor: not-allowed; }

    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .panel-head .muted { margin-bottom: 0; }

    .tab-group {
      display: flex;
      background: var(--surface-alt);
      padding: 3px;
      border-radius: 7px;
      border: 1px solid var(--border);
    }
    .tab-group button {
      padding: 5px 14px;
      border: none;
      background: transparent;
      border-radius: 5px;
      font-weight: 600;
      font-size: 13px;
      color: var(--text-muted);
    }
    .tab-group button.active { background: var(--indigo); color: #fff; }

    .table-scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th {
      text-align: left; font-size: 12px; text-transform: uppercase;
      color: var(--text-muted); padding: 10px 12px;
      border-bottom: 2px solid var(--border);
    }
    td { padding: 11px 12px; border-bottom: 1px solid var(--border); font-size: 14px; }
    .small-date { font-size: 12px; color: var(--text-muted); }

    .status {
      padding: 3px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 700;
    }
    .status.scheduled { background: var(--amber-soft); color: var(--amber); }
    .status.completed { background: var(--green-soft); color: var(--green); }
    .status.cancelled { background: var(--red-soft); color: var(--red); }

    .actions { display: flex; gap: 6px; }
    .btn-outline {
      padding: 5px 10px; border-radius: 6px;
      background: var(--indigo-soft); border: 1px solid #c7d2fe;
      color: var(--indigo); font-size: 12.5px; font-weight: 600;
    }
    .btn-danger-lite {
      padding: 5px 10px; border-radius: 6px;
      background: var(--red-soft); border: 1px solid #fecaca;
      color: var(--red); font-size: 12.5px; font-weight: 600;
    }

    .alert { padding: 9px 12px; border-radius: 7px; font-size: 13px; font-weight: 500; margin-bottom: 12px; }
    .alert.ok { background: var(--green-soft); color: var(--green); }
    .alert.err { background: var(--red-soft); color: var(--red); }
    .empty { text-align: center; color: var(--text-muted); padding: 28px 0; font-size: 14px; }

    @media (max-width: 860px) {
      .grid-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class AppointmentsComponent implements OnInit {
  patients = signal<Patient[]>([]);
  appointments = signal<Appointment[]>([]);
  viewMode = signal<'today' | 'all'>('today');
  submitting = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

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
    private router: Router,
    private location: Location
  ) {}

  goBack() {
    this.location.back();
  }

  ngOnInit() {
    this.setDefaultDateTime();
    this.api.getPatients().subscribe((ps) => {
      this.patients.set(ps);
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
    this.viewMode.set(mode);
    this.loadAppointments();
  }

  loadAppointments() {
    const obs =
      this.viewMode() === 'today'
        ? this.api.getTodayAppointments()
        : this.api.getAppointments();
    obs.subscribe({
      next: (data) => this.appointments.set(data),
      error: () => this.errorMsg.set('Could not load appointments.')
    });
  }

  bookAppointment() {
    this.errorMsg.set('');
    this.successMsg.set('');
    if (!this.form.patientId) {
      this.errorMsg.set('Please select a patient.');
      return;
    }
    this.submitting.set(true);
    this.api.bookAppointment(this.form).subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.successMsg.set(`Booked for ${saved.patient.name} with ${saved.doctorName}!`);
        this.loadAppointments();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err.error?.message || 'Error booking appointment.');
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
        this.successMsg.set('Appointment cancelled.');
        this.loadAppointments();
      }
    });
  }
}
