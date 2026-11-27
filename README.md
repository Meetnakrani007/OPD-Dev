# CareDesk OPD Mini-Module

![OPD CI](https://github.com/Meetnakrani007/OPD-Dev/actions/workflows/ci.yml/badge.svg)

A clean, demo-ready **Outpatient Department (OPD)** mini-module built with **Spring Boot**, **Spring Data JPA**, **Angular**, and **MySQL**.

---

## Features (3 Core Screens)
1. **Patients (`/patients`)** — Register a patient (`name`, `gender`, `age`, `phone`), view all patients, search live by name or phone, and view past consultation history.
2. **Appointments (`/appointments`)** — Book an appointment (`patient`, `doctor`, `department`, `date/time`), switch between **Today's Appointments** and **All Appointments**, cancel or jump directly to consultation.
3. **Consultations (`/consultations`)** — Record vitals (`BP`, `Temperature`, `Pulse`) and clinical notes, automatically mark the appointment as `COMPLETED`, and filter completed consultations by patient.

---

## Project Structure (Clean & Easy to Explain)
```text
OPD/
├── schema.sql                          # MySQL database + tables script
├── .github/workflows/ci.yml            # GitHub Actions (runs Spring Boot tests + Angular build)
├── opd-backend/                        # Spring Boot + JPA REST API (Port 8080)
│   └── src/main/java/com/opd/
│       ├── entity/                     # Patient, Appointment, Consultation (DB Tables)
│       ├── repository/                 # JpaRepository interfaces (SQL queries)
│       ├── controller/                 # REST endpoints (/api/patients, /api/appointments, /api/consultations)
│       └── config/DataSeeder.java      # Seeds sample OPD records on first startup
└── opd-frontend/                       # Angular Standalone UI (Port 4200)
    └── src/app/
        ├── services/api.service.ts     # HttpClient API calls
        └── pages/
            ├── patients/               # Screen 1: Register & Search Patients
            ├── appointments/           # Screen 2: Book & List Appointments
            └── consultations/          # Screen 3: Vitals, Notes & History
```

---

## How to Run (Side-by-Side Terminal Guide)

### Step 1: MySQL Database Setup (Terminal 1)
```bash
# Load database & tables into MySQL
mysql -u root -p < schema.sql

# Open MySQL shell to inspect data live during demo
mysql -u root -p opd_db
```
Useful SQL commands during demo:
```sql
SHOW TABLES;
SELECT * FROM patients;
SELECT * FROM appointments;
SELECT * FROM consultations;
```

### Step 2: Run Spring Boot Backend (Terminal 2)
Update `spring.datasource.password` in `opd-backend/src/main/resources/application.properties` if your MySQL `root` user has a password, then run:
```bash
cd opd-backend
./mvnw spring-boot:run
```
*(Optional zero-DB demo mode using H2 in-memory database: `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev`)*

### Step 3: Run Angular Frontend (Terminal 3)
```bash
cd opd-frontend
npm install
npm start
```
Open **`http://localhost:4200`** in your browser.

---

## Running Tests
```bash
# Backend integration tests (MockMvc + H2)
cd opd-backend && ./mvnw test

# Frontend production build check
cd opd-frontend && npm run build
```

---

## Interview Cheat Sheet (MERN → Spring Boot + Angular)
| Concept | MERN Stack | This Project |
|---|---|---|
| **Database Schema** | Mongoose `Schema` | `@Entity` (`Patient.java`, `Appointment.java`, `Consultation.java`) |
| **DB Queries** | Mongoose `Model.find()` | `JpaRepository` (`PatientRepository.java`, etc.) |
| **API Routes** | Express `app.get/post()` | `@RestController` (`@GetMapping`, `@PostMapping`, `@PatchMapping`) |
| **API Client** | `axios.get/post()` | Angular `HttpClient` in `api.service.ts` |
| **UI State** | React `useState()` | Angular `signal()` (updates UI immediately in zoneless Angular) |
