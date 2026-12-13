-- =============================================================================
-- MediVault Web - Dedicated Isolated MySQL Database Schema
-- Database: medivault_web (Does NOT affect desktop 'medivault' database)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS medivault_web;
USE medivault_web;

-- 1. Base Users Table (Patient, Doctor, Admin)
CREATE TABLE IF NOT EXISTS users (
    user_id  INT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    email    VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    role     VARCHAR(20)  NOT NULL, -- 'PATIENT', 'DOCTOR', 'ADMIN'
    status   VARCHAR(20)  NOT NULL DEFAULT 'APPROVED' -- 'APPROVED', 'PENDING', 'REJECTED'
);

-- 2. Hospitals Table (2 Registered Partner Hospitals)
CREATE TABLE IF NOT EXISTS hospitals (
    hospital_id INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(120) NOT NULL UNIQUE,
    location    VARCHAR(120) NOT NULL,
    description VARCHAR(255)
);

-- 3. Patients Table (Subclass of users)
CREATE TABLE IF NOT EXISTS patients (
    user_id          INT PRIMARY KEY,
    patient_card_id  VARCHAR(8) NOT NULL UNIQUE,
    dob              DATE,
    blood_group      VARCHAR(5),
    allergies        VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 4. Doctors Table (Subclass of users, linked to Hospital & Department)
CREATE TABLE IF NOT EXISTS doctors (
    user_id        INT PRIMARY KEY,
    hospital_id    INT,
    department     VARCHAR(60) NOT NULL DEFAULT 'Physician',
    specialization VARCHAR(100),
    license_no     VARCHAR(50),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id) ON DELETE SET NULL
);

-- 5. Admins Table
CREATE TABLE IF NOT EXISTS admins (
    user_id INT PRIMARY KEY,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 6. Medical Records Table
CREATE TABLE IF NOT EXISTS medical_records (
    record_id  INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id  INT NOT NULL,
    visit_date DATE NOT NULL,
    diagnosis  VARCHAR(255) NOT NULL,
    notes      TEXT,
    FOREIGN KEY (patient_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)  REFERENCES users(user_id) ON DELETE CASCADE
);

-- 7. Prescriptions Table
CREATE TABLE IF NOT EXISTS prescriptions (
    prescription_id INT AUTO_INCREMENT PRIMARY KEY,
    record_id       INT NOT NULL,
    instructions    VARCHAR(255),
    FOREIGN KEY (record_id) REFERENCES medical_records(record_id) ON DELETE CASCADE
);

-- 8. Medicines Table
CREATE TABLE IF NOT EXISTS medicines (
    medicine_id     INT AUTO_INCREMENT PRIMARY KEY,
    prescription_id INT NOT NULL,
    name            VARCHAR(100) NOT NULL,
    dosage          VARCHAR(50),
    frequency       VARCHAR(50),
    duration        VARCHAR(50),
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(prescription_id) ON DELETE CASCADE
);

-- 9. 15-Minute Dynamic Consent PIN Table
CREATE TABLE IF NOT EXISTS consent_pins (
    patient_id INT PRIMARY KEY,
    pin        VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 10. Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id   INT AUTO_INCREMENT PRIMARY KEY,
    patient_id       INT NOT NULL,
    doctor_id        INT NOT NULL,
    appointment_date DATE NOT NULL,
    time_slot        VARCHAR(20) NOT NULL,
    reason           VARCHAR(255),
    status           VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'DECLINED'
    FOREIGN KEY (patient_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)  REFERENCES users(user_id) ON DELETE CASCADE
);

-- 11. Security Audit Log Table
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id      INT AUTO_INCREMENT PRIMARY KEY,
    patient_id  INT NOT NULL,
    doctor_id   INT NOT NULL,
    access_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    action_type VARCHAR(50) NOT NULL, -- 'VIEW_HISTORY', 'ADD_RECORD', 'ACCESS_DENIED'
    status      VARCHAR(30) NOT NULL, -- 'SUCCESS', 'FAILED_INVALID_PIN'
    FOREIGN KEY (patient_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id)  REFERENCES users(user_id) ON DELETE CASCADE
);

-- =============================================================================
-- Seed Initial Demo Accounts, Hospitals & 5 Departments
-- =============================================================================

DELETE FROM medicines;
DELETE FROM prescriptions;
DELETE FROM medical_records;
DELETE FROM appointments;
DELETE FROM consent_pins;
DELETE FROM audit_logs;
DELETE FROM admins;
DELETE FROM doctors;
DELETE FROM patients;
DELETE FROM users;
DELETE FROM hospitals;

-- Seed 2 Hospitals
INSERT INTO hospitals (hospital_id, name, location, description) VALUES
    (1, 'MediCare City Hospital', 'Kochi, Kerala', 'Multi-Specialty Tertiary Care • 5 Specialty Departments'),
    (2, 'Apollo Metro Medical Center', 'Trivandrum, Kerala', 'Super-Specialty Institute • 24/7 Emergency & Outpatient Care');

-- Seed Core Demo Users
INSERT INTO users (user_id, name, email, password, role, status) VALUES
    (1, 'Aisha Menon', 'patient@medivault.com', 'pass123', 'PATIENT', 'APPROVED'),
    (2, 'Dr. Nair', 'doctor@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (3, 'System Admin', 'admin@medivault.com', 'pass123', 'ADMIN', 'APPROVED'),
    (4, 'Dr. Sarah Jenkins', 'sarah@medivault.com', 'pass123', 'DOCTOR', 'PENDING'),
    (5, 'Dr. Arjun Menon', 'arjun.cardiac@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (6, 'Dr. Meera Iyer', 'meera.gyn@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (7, 'Dr. Vikram Rao', 'vikram.ortho@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (8, 'Dr. Kavitha Das', 'kavitha.nephro@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (9, 'Dr. Rohan Kurian', 'rohan.physician@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (10, 'Dr. Priya Varma', 'priya.cardiac@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (11, 'Dr. Anitha Krishnan', 'anitha.gyn@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (12, 'Dr. Siddharth Pillai', 'siddharth.ortho@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (13, 'Dr. Deepa Menon', 'deepa.nephro@medivault.com', 'pass123', 'DOCTOR', 'APPROVED');

-- Seed Patients
INSERT INTO patients (user_id, patient_card_id, dob, blood_group, allergies) VALUES
    (1, 'PA123456', '1996-04-12', 'O+', 'Penicillin');

-- Seed Doctors across Both Hospitals and All 5 Departments
INSERT INTO doctors (user_id, hospital_id, department, specialization, license_no) VALUES
    (2,  1, 'Physician',  'General Physician',       'DOC-1024'),
    (4,  2, 'Cardiac',    'Interventional Cardiologist','DOC-9081'),
    (5,  1, 'Cardiac',    'Senior Cardiologist',     'DOC-2102'),
    (6,  1, 'Gynecology', 'Obstetrician & Gynecologist','DOC-2103'),
    (7,  1, 'Ortho',      'Orthopedic Surgeon',      'DOC-2104'),
    (8,  1, 'Nephrology', 'Consultant Nephrologist', 'DOC-2105'),
    (9,  2, 'Physician',  'Internal Medicine',       'DOC-3101'),
    (10, 2, 'Cardiac',    'Chief Cardiologist',      'DOC-3102'),
    (11, 2, 'Gynecology', 'Senior Gynecologist',     'DOC-3103'),
    (12, 2, 'Ortho',      'Joint & Spine Specialist','DOC-3104'),
    (13, 2, 'Nephrology', 'Renal Care Specialist',   'DOC-3105');

-- Seed Admins
INSERT INTO admins (user_id) VALUES (3);

-- Seed Medical Records & Prescriptions
INSERT INTO medical_records (record_id, patient_id, doctor_id, visit_date, diagnosis, notes) VALUES
    (1, 1, 2, '2026-07-12', 'General Checkup', 'Routine health screening, vitals normal. Prescribed nutritional supplements.');

INSERT INTO prescriptions (prescription_id, record_id, instructions) VALUES
    (1, 1, 'Take after breakfast and lunch');

INSERT INTO medicines (prescription_id, name, dosage, frequency, duration) VALUES
    (1, 'Multivitamin Complex', '1 Tablet', 'Daily after breakfast', '30 days'),
    (1, 'Vitamin C 500mg', '1 Tablet', 'Once daily', '15 days');

-- Seed Appointments
INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, time_slot, reason, status) VALUES
    (1, 1, 2, '2026-09-25', '10:30 AM', 'Routine Follow-up Consultation', 'APPROVED');

-- Seed Audit Log
INSERT INTO audit_logs (log_id, patient_id, doctor_id, access_time, action_type, status) VALUES
    (1, 1, 2, NOW(), 'VIEW_HISTORY', 'SUCCESS');
