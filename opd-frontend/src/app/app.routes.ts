import { Routes } from '@angular/router';
import { PatientsComponent } from './pages/patients/patients.component';
import { AppointmentsComponent } from './pages/appointments/appointments.component';
import { ConsultationsComponent } from './pages/consultations/consultations.component';

export const routes: Routes = [
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  { path: 'patients', component: PatientsComponent },
  { path: 'appointments', component: AppointmentsComponent },
  { path: 'consultations', component: ConsultationsComponent },
  { path: '**', redirectTo: 'patients' }
];
