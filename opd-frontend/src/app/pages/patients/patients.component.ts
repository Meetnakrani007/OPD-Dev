import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, Patient, Consultation } from '../../services/api.service';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="back-bar">
      <button class="btn-back" (click)="goBack()">
        <i class="ri-arrow-left-line"></i> Back
      </button>
    </div>
    <div class="grid-layout">
      <!-- Left: Register Patient Form -->
      <section class="panel">
        <h2>Register Patient</h2>
        <p class="muted">Add a new OPD patient to the database</p>

        <div class="alert ok" *ngIf="successMsg()">{{ successMsg() }}</div>
        <div class="alert err" *ngIf="errorMsg()">{{ errorMsg() }}</div>

        <form (ngSubmit)="registerPatient()" class="stack">
          <label>
            <span>Full Name *</span>
            <input type="text" [(ngModel)]="newPatient.name" name="name" placeholder="e.g. Rohan Patel" required>
          </label>

          <div class="two-col">
            <label>
              <span>Gender *</span>
              <select [(ngModel)]="newPatient.gender" name="gender" required>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label>
              <span>Age *</span>
              <input type="number" [(ngModel)]="newPatient.age" name="age" min="0" max="130" required>
            </label>
          </div>

          <label>
            <span>Phone Number *</span>
            <input type="tel" [(ngModel)]="newPatient.phone" name="phone" placeholder="e.g. 9876543210" required>
          </label>

          <button type="submit" class="btn-indigo" [disabled]="submitting()">
            {{ submitting() ? 'Saving...' : 'Save Patient' }}
          </button>
        </form>
      </section>

      <!-- Right: Patient Directory + Search -->
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2>Patients ({{ patients().length }})</h2>
            <p class="muted">Search by name or phone number</p>
          </div>
          <input
            type="text"
            class="search-input"
            [(ngModel)]="searchQuery"
            (ngModelChange)="loadPatients()"
            placeholder="Search name or phone..."
          >
        </div>

        <div class="table-scroll">
          <table *ngIf="patients().length > 0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Gender / Age</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of patients()">
                <td class="mono">#{{ p.id }}</td>
                <td><strong>{{ p.name }}</strong></td>
                <td>{{ p.gender }}, {{ p.age }}y</td>
                <td class="mono">{{ p.phone }}</td>
                <td class="actions">
                  <button class="btn-lite" (click)="viewHistory(p)">History</button>
                  <button class="btn-outline" (click)="bookForPatient(p)">Book OPD</button>
                </td>
              </tr>
            </tbody>
          </table>

          <p class="empty" *ngIf="patients().length === 0">No patients found.</p>
        </div>
      </section>
    </div>

    <!-- Simple History Drawer -->
    <div class="modal-bg" *ngIf="selectedPatient()" (click)="selectedPatient.set(null)">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div>
            <h3>{{ selectedPatient()?.name }} — Past Consultations</h3>
            <p class="muted">{{ selectedPatient()?.gender }}, {{ selectedPatient()?.age }} yrs • {{ selectedPatient()?.phone }}</p>
          </div>
          <button class="btn-lite" (click)="selectedPatient.set(null)">Close</button>
        </div>
        <div class="modal-list">
          <div class="history-card" *ngFor="let c of patientHistory()">
            <div class="history-row">
              <strong>{{ c.appointment.doctorName }}</strong>
              <span class="tag">{{ c.appointment.department }}</span>
              <span class="muted small">{{ c.completedAt | date:'medium' }}</span>
            </div>
            <div class="vitals">
              <span>BP: <b>{{ c.bp }}</b></span>
              <span>Temp: <b>{{ c.temperature }}</b></span>
              <span *ngIf="c.pulse">Pulse: <b>{{ c.pulse }}</b></span>
            </div>
            <p>{{ c.notes }}</p>
          </div>
          <p class="empty" *ngIf="patientHistory().length === 0">No completed consultations yet.</p>
        </div>
      </div>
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
    .small { font-size: 12px; margin-left: auto; }

    .stack { display: flex; flex-direction: column; gap: 12px; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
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
    .search-input { width: 240px; }

    .table-scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th {
      text-align: left; font-size: 12px; text-transform: uppercase;
      color: var(--text-muted); padding: 10px 12px;
      border-bottom: 2px solid var(--border);
    }
    td { padding: 11px 12px; border-bottom: 1px solid var(--border); font-size: 14px; }
    .mono { font-variant-numeric: tabular-nums; color: var(--text-muted); }
    .actions { display: flex; gap: 6px; }

    .btn-lite {
      padding: 5px 10px; border-radius: 6px;
      background: var(--surface-alt); border: 1px solid var(--border);
      color: var(--text); font-size: 12.5px; font-weight: 600;
    }
    .btn-outline {
      padding: 5px 10px; border-radius: 6px;
      background: var(--indigo-soft); border: 1px solid #c7d2fe;
      color: var(--indigo); font-size: 12.5px; font-weight: 600;
    }

    .alert { padding: 9px 12px; border-radius: 7px; font-size: 13px; font-weight: 500; margin-bottom: 12px; }
    .alert.ok { background: var(--green-soft); color: var(--green); }
    .alert.err { background: var(--red-soft); color: var(--red); }
    .empty { text-align: center; color: var(--text-muted); padding: 28px 0; font-size: 14px; }

    .modal-bg {
      position: fixed; inset: 0; background: rgba(0,0,0,0.4);
      display: flex; align-items: center; justify-content: center;
      padding: 20px; z-index: 100;
    }
    .modal-box {
      background: #fff; border-radius: var(--radius);
      width: 100%; max-width: 560px; max-height: 80vh;
      display: flex; flex-direction: column; padding: 20px;
    }
    .modal-head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid var(--border); padding-bottom: 12px; margin-bottom: 14px; }
    .modal-list { overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
    .history-card { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 12px; }
    .history-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .tag { background: var(--indigo-soft); color: var(--indigo); font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; }
    .vitals { display: flex; gap: 14px; font-size: 13px; color: var(--text-muted); margin-bottom: 6px; }

    @media (max-width: 860px) {
      .grid-layout { grid-template-columns: 1fr; }
      .search-input { width: 100%; }
    }
  `]
})
export class PatientsComponent implements OnInit {
  patients = signal<Patient[]>([]);
  submitting = signal(false);
  successMsg = signal('');
  errorMsg = signal('');
  selectedPatient = signal<Patient | null>(null);
  patientHistory = signal<Consultation[]>([]);

  searchQuery = '';
  newPatient: Patient = { name: '', gender: 'Male', age: 25, phone: '' };

  constructor(private api: ApiService, private router: Router, private location: Location) {}

  goBack() {
    this.location.back();
  }

  ngOnInit() {
    this.loadPatients();
  }

  loadPatients() {
    this.api.getPatients(this.searchQuery).subscribe({
      next: (data) => this.patients.set(data),
      error: () => this.errorMsg.set('Could not load patients. Ensure backend is running.')
    });
  }

  registerPatient() {
    this.errorMsg.set('');
    this.successMsg.set('');
    if (!this.newPatient.name.trim() || !this.newPatient.phone.trim()) {
      this.errorMsg.set('Name and phone number are required.');
      return;
    }
    this.submitting.set(true);
    this.api.createPatient(this.newPatient).subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.successMsg.set(`Patient "${saved.name}" registered (#${saved.id}).`);
        this.newPatient = { name: '', gender: 'Male', age: 25, phone: '' };
        this.loadPatients();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err.error?.message || 'Failed to register patient.');
      }
    });
  }

  viewHistory(p: Patient) {
    this.selectedPatient.set(p);
    this.patientHistory.set([]);
    if (p.id) {
      this.api.getPatientConsultations(p.id).subscribe({
        next: (list) => this.patientHistory.set(list)
      });
    }
  }

  bookForPatient(p: Patient) {
    this.router.navigate(['/appointments'], { queryParams: { patientId: p.id } });
  }
}
