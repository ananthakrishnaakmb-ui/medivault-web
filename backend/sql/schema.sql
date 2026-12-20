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
    (1, 'Meditrina Hospital', 'Kollam, Kerala', 'Multi-Specialty Tertiary Care • 5 Specialty Departments'),
    (2, 'N S Hospital', 'Kollam, Kerala', 'Super-Specialty Institute • 24/7 Emergency & Outpatient Care');

-- Seed Core Demo Users & 50 Approved Doctors (5 per dept x 5 depts x 2 hospitals)
INSERT INTO users (user_id, name, email, password, role, status) VALUES
    (1, 'Aisha Menon', 'patient@medivault.com', 'pass123', 'PATIENT', 'APPROVED'),
    (2, 'Dr. Nair', 'doctor@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (3, 'System Admin', 'admin@medivault.com', 'pass123', 'ADMIN', 'APPROVED'),
    (4, 'Dr. Sarah Jenkins', 'sarah@medivault.com', 'pass123', 'DOCTOR', 'PENDING'),
    (5,  'Dr. Arjun Menon',          'arjun.cardiac@medivault.com',    'pass123', 'DOCTOR', 'APPROVED'),
    (6,  'Dr. Meera Iyer',           'meera.gyn@medivault.com',        'pass123', 'DOCTOR', 'APPROVED'),
    (7,  'Dr. Vikram Rao',           'vikram.ortho@medivault.com',     'pass123', 'DOCTOR', 'APPROVED'),
    (8,  'Dr. Kavitha Das',          'kavitha.nephro@medivault.com',   'pass123', 'DOCTOR', 'APPROVED'),
    (9,  'Dr. Rohan Kurian',         'rohan.physician@medivault.com',  'pass123', 'DOCTOR', 'APPROVED'),
    (10, 'Dr. Priya Varma',          'priya.cardiac@medivault.com',    'pass123', 'DOCTOR', 'APPROVED'),
    (11, 'Dr. Anitha Krishnan',      'anitha.gyn@medivault.com',       'pass123', 'DOCTOR', 'APPROVED'),
    (12, 'Dr. Siddharth Pillai',     'siddharth.ortho@medivault.com',  'pass123', 'DOCTOR', 'APPROVED'),
    (13, 'Dr. Deepa Menon',          'deepa.nephro@medivault.com',     'pass123', 'DOCTOR', 'APPROVED'),
    (14, 'Dr. Suresh Babu',          'suresh.physician@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (15, 'Dr. Lakshmi Menon',        'lakshmi.physician@medivault.com','pass123', 'DOCTOR', 'APPROVED'),
    (16, 'Dr. Manoj Varghese',       'manoj.physician@medivault.com',  'pass123', 'DOCTOR', 'APPROVED'),
    (17, 'Dr. Rekha Pillai',         'rekha.physician@medivault.com',  'pass123', 'DOCTOR', 'APPROVED'),
    (18, 'Dr. Harishankar K',        'hari.cardiac@medivault.com',     'pass123', 'DOCTOR', 'APPROVED'),
    (19, 'Dr. Nandini Varma',        'nandini.cardiac@medivault.com',  'pass123', 'DOCTOR', 'APPROVED'),
    (20, 'Dr. Rajeshwari Nair',      'rajeshwari.cardiac@medivault.com','pass123','DOCTOR', 'APPROVED'),
    (21, 'Dr. Vivek Nambiar',        'vivek.cardiac@medivault.com',    'pass123', 'DOCTOR', 'APPROVED'),
    (22, 'Dr. Divya S',              'divya.gyn@medivault.com',        'pass123', 'DOCTOR', 'APPROVED'),
    (23, 'Dr. Sandhya Mohan',        'sandhya.gyn@medivault.com',      'pass123', 'DOCTOR', 'APPROVED'),
    (24, 'Dr. Geetha Warrier',       'geetha.gyn@medivault.com',       'pass123', 'DOCTOR', 'APPROVED'),
    (25, 'Dr. Remya George',         'remya.gyn@medivault.com',        'pass123', 'DOCTOR', 'APPROVED'),
    (26, 'Dr. Kiran Chandran',       'kiran.ortho@medivault.com',      'pass123', 'DOCTOR', 'APPROVED'),
    (27, 'Dr. Nikhil Thomas',        'nikhil.ortho@medivault.com',     'pass123', 'DOCTOR', 'APPROVED'),
    (28, 'Dr. Pradeep Kumar',        'pradeep.ortho@medivault.com',    'pass123', 'DOCTOR', 'APPROVED'),
    (29, 'Dr. Anoop Mathew',         'anoop.ortho@medivault.com',      'pass123', 'DOCTOR', 'APPROVED'),
    (30, 'Dr. Biju Panicker',        'biju.nephro@medivault.com',      'pass123', 'DOCTOR', 'APPROVED'),
    (31, 'Dr. Sreeja Radhakrishnan', 'sreeja.nephro@medivault.com',    'pass123', 'DOCTOR', 'APPROVED'),
    (32, 'Dr. Vinod Sankar',         'vinod.nephro@medivault.com',     'pass123', 'DOCTOR', 'APPROVED'),
    (33, 'Dr. Ashwathy Raj',         'ashwathy.nephro@medivault.com',  'pass123', 'DOCTOR', 'APPROVED'),
    (34, 'Dr. Mathew Joseph',        'mathew.physician@medivault.com', 'pass123', 'DOCTOR', 'APPROVED'),
    (35, 'Dr. Bindu Gopalan',        'bindu.physician@medivault.com',  'pass123', 'DOCTOR', 'APPROVED'),
    (36, 'Dr. Fazil Rahman',         'fazil.physician@medivault.com',  'pass123', 'DOCTOR', 'APPROVED'),
    (37, 'Dr. Maya Krishnan',        'maya.physician@medivault.com',   'pass123', 'DOCTOR', 'APPROVED'),
    (38, 'Dr. Sanjay Menon',         'sanjay.cardiac@medivault.com',   'pass123', 'DOCTOR', 'APPROVED'),
    (39, 'Dr. Jacob Cherian',        'jacob.cardiac@medivault.com',    'pass123', 'DOCTOR', 'APPROVED'),
    (40, 'Dr. Sneha Rajan',          'sneha.cardiac@medivault.com',    'pass123', 'DOCTOR', 'APPROVED'),
    (41, 'Dr. Aditya Unni',          'aditya.cardiac@medivault.com',   'pass123', 'DOCTOR', 'APPROVED'),
    (42, 'Dr. Shalini Namboodiri',   'shalini.gyn@medivault.com',      'pass123', 'DOCTOR', 'APPROVED'),
    (43, 'Dr. Nisha Sebastian',      'nisha.gyn@medivault.com',        'pass123', 'DOCTOR', 'APPROVED'),
    (44, 'Dr. Reshma Salim',         'reshma.gyn@medivault.com',       'pass123', 'DOCTOR', 'APPROVED'),
    (45, 'Dr. Aparna Devi',          'aparna.gyn@medivault.com',       'pass123', 'DOCTOR', 'APPROVED'),
    (46, 'Dr. Gokul Krishnan',       'gokul.ortho@medivault.com',      'pass123', 'DOCTOR', 'APPROVED'),
    (47, 'Dr. Tijo Abraham',         'tijo.ortho@medivault.com',       'pass123', 'DOCTOR', 'APPROVED'),
    (48, 'Dr. Vishnu Prasad',        'vishnu.ortho@medivault.com',     'pass123', 'DOCTOR', 'APPROVED'),
    (49, 'Dr. Aparna Suresh',        'aparna.ortho@medivault.com',     'pass123', 'DOCTOR', 'APPROVED'),
    (50, 'Dr. Krishnanunni R',       'krishnanunni.nephro@medivault.com','pass123','DOCTOR','APPROVED'),
    (51, 'Dr. Fathima Beevi',        'fathima.nephro@medivault.com',   'pass123', 'DOCTOR', 'APPROVED'),
    (52, 'Dr. Rahul Dev',            'rahul.nephro@medivault.com',     'pass123', 'DOCTOR', 'APPROVED'),
    (53, 'Dr. Swapna Paul',          'swapna.nephro@medivault.com',    'pass123', 'DOCTOR', 'APPROVED');

-- Seed Patients
INSERT INTO patients (user_id, patient_card_id, dob, blood_group, allergies) VALUES
    (1, 'PA123456', '1996-04-12', 'O+', 'Penicillin');

-- Seed Doctors across Both Hospitals and All 5 Departments (5 per department)
INSERT INTO doctors (user_id, hospital_id, department, specialization, license_no) VALUES
    (2,  1, 'Physician',  'General Physician',               'DOC-1024'),
    (4,  2, 'Cardiac',    'Interventional Cardiologist',     'DOC-9081'),
    (5,  1, 'Cardiac',    'Senior Cardiologist',             'DOC-2102'),
    (6,  1, 'Gynecology', 'Obstetrician & Gynecologist',     'DOC-2103'),
    (7,  1, 'Ortho',      'Orthopedic Surgeon',              'DOC-2104'),
    (8,  1, 'Nephrology', 'Consultant Nephrologist',         'DOC-2105'),
    (9,  2, 'Physician',  'Internal Medicine',               'DOC-3101'),
    (10, 2, 'Cardiac',    'Chief Cardiologist',              'DOC-3102'),
    (11, 2, 'Gynecology', 'Senior Gynecologist',             'DOC-3103'),
    (12, 2, 'Ortho',      'Joint & Spine Specialist',        'DOC-3104'),
    (13, 2, 'Nephrology', 'Renal Care Specialist',           'DOC-3105'),
    (14, 1, 'Physician',  'Internal Medicine Specialist',    'DOC-2111'),
    (15, 1, 'Physician',  'Family Medicine Consultant',      'DOC-2112'),
    (16, 1, 'Physician',  'Diabetology & General Medicine',  'DOC-2113'),
    (17, 1, 'Physician',  'Senior General Physician',        'DOC-2114'),
    (18, 1, 'Cardiac',    'Interventional Cardiologist',     'DOC-2211'),
    (19, 1, 'Cardiac',    'Clinical Cardiologist',           'DOC-2212'),
    (20, 1, 'Cardiac',    'Pediatric Cardiologist',          'DOC-2213'),
    (21, 1, 'Cardiac',    'Electrophysiologist',             'DOC-2214'),
    (22, 1, 'Gynecology', 'Maternal Fetal Specialist',       'DOC-2311'),
    (23, 1, 'Gynecology', 'Laparoscopic Gynecologist',       'DOC-2312'),
    (24, 1, 'Gynecology', 'Senior Obstetrician',             'DOC-2313'),
    (25, 1, 'Gynecology', 'Fertility & Gynecology Consultant','DOC-2314'),
    (26, 1, 'Ortho',      'Joint Replacement Surgeon',       'DOC-2411'),
    (27, 1, 'Ortho',      'Sports Medicine & Arthroscopy',   'DOC-2412'),
    (28, 1, 'Ortho',      'Spine & Trauma Surgeon',          'DOC-2413'),
    (29, 1, 'Ortho',      'Pediatric Orthopedist',           'DOC-2414'),
    (30, 1, 'Nephrology', 'Dialysis & Transplant Specialist','DOC-2511'),
    (31, 1, 'Nephrology', 'Clinical Nephrologist',           'DOC-2512'),
    (32, 1, 'Nephrology', 'Renal Hypertension Specialist',   'DOC-2513'),
    (33, 1, 'Nephrology', 'Pediatric Nephrologist',          'DOC-2514'),
    (34, 2, 'Physician',  'Senior General Physician',        'DOC-3111'),
    (35, 2, 'Physician',  'Consultant Physician',            'DOC-3112'),
    (36, 2, 'Physician',  'Geriatric & General Medicine',    'DOC-3113'),
    (37, 2, 'Physician',  'Infectious Disease & Medicine',   'DOC-3114'),
    (38, 2, 'Cardiac',    'Interventional Cardiologist',     'DOC-3211'),
    (39, 2, 'Cardiac',    'Heart Failure Specialist',        'DOC-3212'),
    (40, 2, 'Cardiac',    'Non-Invasive Cardiologist',       'DOC-3213'),
    (41, 2, 'Cardiac',    'Cardiovascular Specialist',       'DOC-3214'),
    (42, 2, 'Gynecology', 'Obstetrician & Gynecologist',     'DOC-3311'),
    (43, 2, 'Gynecology', 'High-Risk Pregnancy Specialist',  'DOC-3312'),
    (44, 2, 'Gynecology', 'Gynecologic Oncologist',          'DOC-3313'),
    (45, 2, 'Gynecology', 'Reproductive Medicine Specialist','DOC-3314'),
    (46, 2, 'Ortho',      'Senior Orthopedic Surgeon',       'DOC-3411'),
    (47, 2, 'Ortho',      'Trauma & Fracture Specialist',    'DOC-3412'),
    (48, 2, 'Ortho',      'Sports & Knee Surgeon',           'DOC-3413'),
    (49, 2, 'Ortho',      'Spine & Rehab Specialist',        'DOC-3414'),
    (50, 2, 'Nephrology', 'Senior Nephrologist',             'DOC-3511'),
    (51, 2, 'Nephrology', 'Renal Transplant Physician',      'DOC-3512'),
    (52, 2, 'Nephrology', 'Dialysis Unit Head',              'DOC-3513'),
    (53, 2, 'Nephrology', 'Consultant Nephrologist',         'DOC-3514');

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
