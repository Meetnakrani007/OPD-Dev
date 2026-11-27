import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, Patient, Consultation } from '../../services/api.service';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="patients-page">
      <div class="page-header">
        <div>
          <h1>Patient Registration & Directory</h1>
          <p>Register new OPD patients and search records by name or phone</p>
        </div>
        <button class="btn-primary" (click)="showForm = !showForm">
          <i [class]="showForm ? 'ri-close-line' : 'ri-user-add-line'"></i>
          {{ showForm ? 'Close Form' : 'Register Patient' }}
        </button>
      </div>

      <!-- Toast Feedback -->
      <div class="toast success" *ngIf="successMsg">
        <i class="ri-checkbox-circle-line"></i> {{ successMsg }}
      </div>
      <div class="toast error" *ngIf="errorMsg">
        <i class="ri-error-warning-line"></i> {{ errorMsg }}
      </div>

      <!-- Registration Card -->
      <div class="card form-card" *ngIf="showForm">
        <h2><i class="ri-user-add-line"></i> New Patient Registration</h2>
        <form (ngSubmit)="registerPatient()" class="form-grid">
          <div class="form-group">
            <label>Full Name *</label>
            <input type="text" [(ngModel)]="newPatient.name" name="name" placeholder="e.g. Aarav Patel" required>
          </div>
          <div class="form-group">
            <label>Gender *</label>
            <select [(ngModel)]="newPatient.gender" name="gender" required>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div class="form-group">
            <label>Age (Years) *</label>
            <input type="number" [(ngModel)]="newPatient.age" name="age" min="0" max="130" placeholder="e.g. 32" required>
          </div>
          <div class="form-group">
            <label>Phone Number *</label>
            <input type="tel" [(ngModel)]="newPatient.phone" name="phone" placeholder="e.g. 9876543210" required>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn-primary" [disabled]="submitting">
              <i class="ri-save-line"></i> {{ submitting ? 'Saving...' : 'Save Patient' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Search + Patient List -->
      <div class="card">
        <div class="card-toolbar">
          <div class="search-box">
            <i class="ri-search-line"></i>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearch()"
              placeholder="Search patient by name or phone number..."
            >
            <button class="clear-btn" *ngIf="searchQuery" (click)="searchQuery = ''; onSearch()">
              <i class="ri-close-line"></i>
            </button>
          </div>
          <span class="count-pill">{{ patients.length }} Patients</span>
        </div>

        <div class="table-wrapper">
          <table *ngIf="patients.length > 0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of patients">
                <td class="id-col">#{{ p.id }}</td>
                <td>
                  <div class="patient-cell">
                    <div class="avatar">{{ p.name.charAt(0).toUpperCase() }}</div>
                    <span class="name">{{ p.name }}</span>
                  </div>
                </td>
                <td>
                  <span class="gender-pill" [class.female]="p.gender === 'Female'">{{ p.gender }}</span>
                </td>
                <td>{{ p.age }} yrs</td>
                <td class="phone-col"><i class="ri-phone-line"></i> {{ p.phone }}</td>
                <td>
                  <div class="row-actions">
                    <button class="btn-sm outline" (click)="viewHistory(p)">
                      <i class="ri-file-list-3-line"></i> History
                    </button>
                    <button class="btn-sm accent" (click)="bookForPatient(p)">
                      <i class="ri-calendar-event-line"></i> Book OPD
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="empty-state" *ngIf="patients.length === 0">
            <i class="ri-user-search-line"></i>
            <p>No patients found{{ searchQuery ? ' matching "' + searchQuery + '"' : '' }}</p>
          </div>
        </div>
      </div>

      <!-- Patient Consultation History Modal -->
      <div class="modal-backdrop" *ngIf="selectedPatient" (click)="selectedPatient = null">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <h3>{{ selectedPatient.name }} — Consultation History</h3>
              <p>{{ selectedPatient.gender }}, {{ selectedPatient.age }} yrs • {{ selectedPatient.phone }}</p>
            </div>
            <button class="close-modal" (click)="selectedPatient = null"><i class="ri-close-line"></i></button>
          </div>
          <div class="modal-body">
            <div class="history-item" *ngFor="let c of patientConsultations">
              <div class="history-top">
                <strong>{{ c.appointment.doctorName }}</strong>
                <span class="dept-tag">{{ c.appointment.department }}</span>
                <span class="date-tag">{{ c.completedAt | date:'medium' }}</span>
              </div>
              <div class="vitals-row">
                <span><i class="ri-heart-pulse-line"></i> BP: <strong>{{ c.bp }}</strong></span>
                <span><i class="ri-temp-hot-line"></i> Temp: <strong>{{ c.temperature }}</strong></span>
                <span *ngIf="c.pulse"><i class="ri-pulse-line"></i> Pulse: <strong>{{ c.pulse }}</strong></span>
              </div>
              <p class="notes">{{ c.notes }}</p>
            </div>
            <div class="empty-state" *ngIf="patientConsultations.length === 0">
              <i class="ri-file-unknow-line"></i>
              <p>No completed consultations recorded for this patient yet.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .patients-page { max-width: 1200px; }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      gap: 16px;
      flex-wrap: wrap;
    }

    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--text); }
    .page-header p { color: var(--text-secondary); font-size: 0.9rem; }

    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white;
      border-radius: var(--radius);
      font-weight: 600;
      font-size: 0.9rem;
    }
    .btn-primary:hover:not(:disabled) {
      box-shadow: 0 4px 14px rgba(13, 148, 136, 0.35);
      transform: translateY(-1px);
    }

    .toast {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 18px;
      border-radius: var(--radius);
      margin-bottom: 20px;
      font-weight: 500;
      font-size: 0.9rem;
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
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 18px;
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--primary-dark);
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      align-items: end;
    }

    .form-group label {
      display: block;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 6px;
    }

    .form-group input, .form-group select {
      width: 100%;
      padding: 10px 14px;
      border: 1.5px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg);
      color: var(--text);
    }
    .form-group input:focus, .form-group select:focus {
      border-color: var(--primary);
      background: white;
    }

    .card-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 18px 24px;
      border-bottom: 1px solid var(--border);
      gap: 16px;
      flex-wrap: wrap;
    }

    .search-box {
      flex: 1;
      max-width: 420px;
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--bg);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      padding: 8px 14px;
    }
    .search-box:focus-within { border-color: var(--primary); background: white; }
    .search-box i { color: var(--text-muted); }
    .search-box input { flex: 1; border: none; background: none; color: var(--text); }
    .clear-btn { background: none; color: var(--text-muted); padding: 2px; }

    .count-pill {
      padding: 6px 14px;
      background: var(--primary-50);
      color: var(--primary-dark);
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.82rem;
    }

    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th {
      text-align: left;
      padding: 12px 20px;
      font-size: 0.78rem;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--text-secondary);
      background: var(--surface-hover);
    }
    td { padding: 14px 20px; border-top: 1px solid var(--border); font-size: 0.92rem; }
    tr:hover td { background: var(--surface-hover); }

    .id-col { color: var(--text-muted); font-weight: 600; }
    .patient-cell { display: flex; align-items: center; gap: 10px; }
    .avatar {
      width: 34px; height: 34px;
      border-radius: 50%;
      background: var(--primary-100);
      color: var(--primary-dark);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700;
    }
    .name { font-weight: 600; }

    .gender-pill {
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      background: rgba(59, 130, 246, 0.1);
      color: #2563eb;
    }
    .gender-pill.female {
      background: rgba(236, 72, 153, 0.1);
      color: #db2777;
    }

    .phone-col { color: var(--text-secondary); white-space: nowrap; }
    .row-actions { display: flex; gap: 8px; }
    .btn-sm {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      font-weight: 600;
    }
    .btn-sm.outline {
      background: white;
      border: 1px solid var(--border);
      color: var(--text);
    }
    .btn-sm.outline:hover { border-color: var(--primary); color: var(--primary); }
    .btn-sm.accent { background: var(--primary-50); color: var(--primary-dark); }
    .btn-sm.accent:hover { background: var(--primary-100); }

    .empty-state { padding: 48px 24px; text-align: center; color: var(--text-muted); }
    .empty-state i { font-size: 2.4rem; display: block; margin-bottom: 10px; }

    /* Modal */
    .modal-backdrop {
      position: fixed; inset: 0;
      background: rgba(15, 23, 42, 0.5);
      backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center;
      padding: 20px; z-index: 200;
    }
    .modal-card {
      background: white;
      border-radius: var(--radius-lg);
      width: 100%; max-width: 640px;
      max-height: 85vh; display: flex; flex-direction: column;
      box-shadow: 0 20px 50px rgba(0,0,0,0.2);
    }
    .modal-header {
      padding: 20px 24px;
      border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: flex-start;
    }
    .modal-header h3 { font-size: 1.15rem; font-weight: 700; }
    .modal-header p { font-size: 0.85rem; color: var(--text-secondary); }
    .close-modal { background: none; font-size: 1.4rem; color: var(--text-muted); }
    .modal-body { padding: 20px 24px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }

    .history-item {
      padding: 16px;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg);
    }
    .history-top { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
    .dept-tag {
      padding: 2px 10px; border-radius: 999px;
      background: var(--primary-100); color: var(--primary-dark);
      font-size: 0.75rem; font-weight: 600;
    }
    .date-tag { margin-left: auto; font-size: 0.78rem; color: var(--text-muted); }
    .vitals-row { display: flex; gap: 16px; flex-wrap: wrap; font-size: 0.85rem; margin-bottom: 8px; color: var(--text-secondary); }
    .vitals-row i { color: var(--primary); }
    .notes { font-size: 0.9rem; color: var(--text); }
  `]
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  searchQuery = '';
  showForm = true;
  submitting = false;
  successMsg = '';
  errorMsg = '';

  newPatient: Patient = { name: '', gender: 'Male', age: 25, phone: '' };
  selectedPatient: Patient | null = null;
  patientConsultations: Consultation[] = [];

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.loadPatients();
  }

  loadPatients() {
    this.api.getPatients(this.searchQuery).subscribe({
      next: (data) => (this.patients = data),
      error: () => (this.errorMsg = 'Failed to load patients. Check backend connection.')
    });
  }

  onSearch() {
    this.loadPatients();
  }

  registerPatient() {
    this.errorMsg = '';
    this.successMsg = '';
    if (!this.newPatient.name.trim() || !this.newPatient.phone.trim()) {
      this.errorMsg = 'Name and phone number are required.';
      return;
    }
    this.submitting = true;
    this.api.createPatient(this.newPatient).subscribe({
      next: (saved) => {
        this.submitting = false;
        this.successMsg = `Patient "${saved.name}" registered successfully!`;
        this.newPatient = { name: '', gender: 'Male', age: 25, phone: '' };
        this.loadPatients();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMsg = err.error?.message || 'Error registering patient.';
      }
    });
  }

  viewHistory(patient: Patient) {
    this.selectedPatient = patient;
    this.patientConsultations = [];
    if (patient.id) {
      this.api.getPatientConsultations(patient.id).subscribe({
        next: (data) => (this.patientConsultations = data)
      });
    }
  }

  bookForPatient(patient: Patient) {
    this.router.navigate(['/appointments'], { queryParams: { patientId: patient.id } });
  }
}
