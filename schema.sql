-- OPD Mini-Module MySQL Database Script
-- Run in terminal: mysql -u root -p < schema.sql

CREATE DATABASE IF NOT EXISTS opd_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE opd_db;

CREATE TABLE IF NOT EXISTS patients (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    gender VARCHAR(20) NOT NULL,
    age INT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS appointments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    doctor_name VARCHAR(100) NOT NULL,
    department VARCHAR(80) DEFAULT 'General Medicine',
    appointment_time DATETIME NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED',
    CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS consultations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id BIGINT NOT NULL UNIQUE,
    bp VARCHAR(30) NOT NULL,
    temperature VARCHAR(30) NOT NULL,
    pulse VARCHAR(30),
    notes VARCHAR(1000) NOT NULL,
    completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_consultation_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
);

-- Sample Demo Data (inserted only if patients table is empty)
INSERT INTO patients (name, gender, age, phone)
SELECT 'Rohan Patel', 'Male', 34, '9876543210'
WHERE NOT EXISTS (SELECT 1 FROM patients);

INSERT INTO patients (name, gender, age, phone)
SELECT 'Priya Sharma', 'Female', 28, '9825011223'
WHERE (SELECT COUNT(*) FROM patients) = 1;

INSERT INTO patients (name, gender, age, phone)
SELECT 'Karan Verma', 'Male', 46, '9911223344'
WHERE (SELECT COUNT(*) FROM patients) = 2;

INSERT INTO patients (name, gender, age, phone)
SELECT 'Ananya Desai', 'Female', 61, '9898776655'
WHERE (SELECT COUNT(*) FROM patients) = 3;
