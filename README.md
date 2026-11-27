# OPD Mini-Module (Spring Boot + JPA + Angular + MySQL)

A clean, demo-ready Outpatient Department (OPD) mini-module built with **Spring Boot**, **Spring Data JPA**, **Angular**, and **MySQL** (with an H2 in-memory `dev` profile for zero-setup demos).

## Core Modules
1. **Patient Registration** (`/patients`) — Register patients (name, gender, age, phone), list all patients, live search by name or phone, and view consultation history.
2. **Appointment Booking** (`/appointments`) — Book appointments (patient, doctor, department, date/time), view Today's Queue or All Appointments, cancel or jump straight into consultation.
3. **Doctor Consultation Summary** (`/consultations`) — Record vitals (BP, temperature, pulse) & clinical notes, automatically mark the appointment as `COMPLETED`, and filter completed consultations by patient.
4. **Demo Login** (`/login`) — Quick staff login (`doctor` / `opd123`).

## Architecture (MERN to Spring Boot + Angular Mapping)
| MERN Stack | This Project | Purpose |
|---|---|---|
| Mongoose Schema | `@Entity` (`entity/*.java`) | Maps Java classes to MySQL tables |
| Mongoose Model | `JpaRepository` (`repository/*.java`) | Auto-generates SQL CRUD & search queries |
| Express Router/Controller | `@RestController` (`controller/*.java`) | Exposes `/api/*` REST endpoints |
| React Components | Standalone Components (`pages/*`) | UI screens with two-way `[(ngModel)]` binding |
| Axios Service | `ApiService` (`services/api.service.ts`) | Typed `HttpClient` calls returning RxJS `Observable` |

## Quick Start

### 1. Backend (Spring Boot)
**Option A — MySQL (Default):**
1. Ensure MySQL is running on `localhost:3306` (you can run `schema.sql` or let Hibernate auto-create `opd_db`).
2. Update `spring.datasource.password` in `opd-backend/src/main/resources/application.properties` if your root user has a password.
3. Run:
   ```bash
   cd opd-backend
   ./mvnw spring-boot:run
   ```

**Option B — H2 In-Memory Demo Mode (Zero DB Config):**
```bash
cd opd-backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

### 2. Frontend (Angular)
```bash
cd opd-frontend
npm install
npm start
```
Open `http://localhost:4200` and sign in with **`doctor`** / **`opd123`**.
