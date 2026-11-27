import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Patient {
  id?: number;
  name: string;
  gender: string;
  age: number;
  phone: string;
  createdAt?: string;
}

export interface Appointment {
  id?: number;
  patient: Patient;
  doctorName: string;
  department: string;
  appointmentTime: string;
  status: string;
}

export interface Consultation {
  id?: number;
  appointment: Appointment;
  bp: string;
  temperature: string;
  pulse: string;
  notes: string;
  completedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // ─── Patients ───────────────────────────────
  getPatients(query?: string): Observable<Patient[]> {
    let params = new HttpParams();
    if (query) params = params.set('q', query);
    return this.http.get<Patient[]>(`${this.base}/patients`, { params });
  }

  getPatient(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.base}/patients/${id}`);
  }

  createPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(`${this.base}/patients`, patient);
  }

  // ─── Appointments ───────────────────────────
  getAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.base}/appointments`);
  }

  getTodayAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.base}/appointments/today`);
  }

  bookAppointment(data: any): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.base}/appointments`, data);
  }

  updateAppointmentStatus(id: number, status: string): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.base}/appointments/${id}/status`, { status });
  }

  // ─── Consultations ─────────────────────────
  getConsultations(): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${this.base}/consultations`);
  }

  getPatientConsultations(patientId: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${this.base}/consultations/patient/${patientId}`);
  }

  saveConsultation(data: any): Observable<Consultation> {
    return this.http.post<Consultation>(`${this.base}/consultations`, data);
  }

  // ─── Auth ───────────────────────────────────
  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.base}/auth/login`, { username, password });
  }
}
