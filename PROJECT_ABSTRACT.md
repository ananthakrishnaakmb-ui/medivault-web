# Project Abstract: MediVault — A Secure, Consent-Driven Healthcare Record Portal

**Project Title:** MediVault — A Secure, Consent-Driven Healthcare Record Portal  
**Technology Domain:** Full-Stack Healthcare Information Systems, Role-Based Access Control, Relational Databases  
**Tech Stack:** Java 26 SE (`com.sun.net.httpserver`), MySQL 8.0 (`medivault_web`), JDBC Type 4 (`mysql-connector-j-26.7.0`), Google Gson (`2.13.2`), HTML5 / CSS3 / Vanilla JavaScript  

---

## Submitted By

| Name | Roll Number |
| :--- | :--- |
| **AMAL SALEEL** | `B25CSA09` |
| **ANANTHAKRISHNA M B** | `B25CSA10` |
| **ANAS NAHAS** | `B25CSA11` |
| **ANJANA S** | `B25CSA12` |
| **SNEHA SEKHAR** | `B25CSA83` |

---

## 1. Abstract

In conventional healthcare environments, patient medical records are either trapped in fragile, non-portable paper files or locked inside institution-specific Electronic Health Record (EHR) silos. Even when digital portals exist, access control is typically coarse and permanent—once a clinician views a patient’s chart, there is rarely an automatic expiration boundary or a patient-visible record of every access attempt. Furthermore, unchecked practitioner onboarding creates risks of unauthorized clinical data exposure.

**MediVault** addresses these challenges through a **consent-driven, three-tier web healthcare record portal** built from the ground up on a zero-framework **Java 26 SE REST backend** and an isolated **MySQL 8.0** relational database (`medivault_web`), paired with a responsive Single-Page Application (SPA) frontend. MediVault enforces **patient-owned, time-bound data sharing**: a patient’s historical diagnoses, physician notes, and prescriptions remain inaccessible to doctors until the patient explicitly generates a **dynamic 6-digit Consent PIN** valid strictly for **15 minutes**, as enforced by the database server clock (`DATE_ADD(NOW(), INTERVAL 15 MINUTE)`).

The backend (`MediVaultServer`) exposes **11 RESTful JSON endpoints** powered by `com.sun.net.httpserver.HttpServer` and a cached thread pool executor (`Executors.newCachedThreadPool()`), cleanly decoupled from SQL persistence via **seven Data Access Object (DAO) classes** (`UserDAO`, `PatientDAO`, `DoctorDAO`, `ConsentDAO`, `MedicalRecordDAO`, `AppointmentDAO`, and `AuditLogDAO`) utilizing parameterized `PreparedStatement` queries to prevent SQL injection. Multi-table clinical writes—saving a medical record, its linked prescription instructions, and multiple medicine entries—are executed atomically within explicit JDBC ACID transactions (`conn.setAutoCommit(false)` / `commit()` / `rollback()`).

Role-based governance enforces strict least-privilege separation across three user roles (**Patient**, **Doctor**, and **Admin**): newly registered doctors start in a `PENDING` state and cannot log in until verified and approved by an Administrator, while every authorized (`SUCCESS`) or rejected (`FAILED_INVALID_PIN`) medical history lookup is permanently recorded in an immutable **Security Audit Ledger** (`audit_logs`) visible to the patient. Additionally, `DBConnection` automatically provisions the `medivault_web` schema and initial seed data on startup, and the frontend implements hybrid offline resilience via `localStorage` when deployed statically without a live backend.

---

## 2. Problem Statement

Healthcare providers need rapid access to accurate longitudinal medical histories (past diagnoses, allergies, and prescribed medications) to deliver safe clinical care, yet existing solutions exhibit four major gaps:
1. **Fragmented Records:** Paper prescriptions and isolated hospital databases hinder cross-clinic portability and delay emergency decisions.
2. **Indefinite Access Grants:** Traditional EHR permissions rarely expire automatically after a consultation ends.
3. **Lack of Patient-Visible Auditability:** Patients cannot inspect who viewed their health records, when, or whether unauthorized PIN attempts occurred.
4. **Unverified Practitioner Registration:** Open registration without license approval invites unauthorized access risks.

---

## 3. Proposed System & Key Innovations

1. **Dynamic 15-Minute Ephemeral Consent PIN (`ConsentDAO`):**  
   Patients generate a 6-digit OTP stored in `consent_pins` with server-side expiration (`expires_at > NOW()`), enabling offline-friendly verbal sharing during in-person consultations without relying on SMS delivery.
2. **Zero-Trust Clinical Decryption & Forensic Audit Ledger (`AuditLogDAO`):**  
   Doctors look up patients by their unique 8-character Card ID (2 letters + 6 digits, e.g., `PA123456`) and verify the active PIN via `/api/doctor/verify-pin`. Both valid accesses (`SUCCESS`) and failed attempts (`FAILED_INVALID_PIN`) are logged with timestamps.
3. **ACID Multi-Medicine Prescription Persistence (`MedicalRecordDAO`):**  
   `saveRecordWithPrescription()` binds inserts across `medical_records`, `prescriptions`, and `medicines` inside a single JDBC transaction with automatic rollback on failure.
4. **Administrator License Gatekeeping (`DoctorDAO` & `UserDAO`):**  
   Doctor accounts remain `PENDING` until an Administrator reviews their specialization and license number (`APPROVED` / `REJECTED`) through `/api/admin/doctors`.
5. **Isolated Auto-Bootstrapping Persistence (`DBConnection`):**  
   Connects exclusively to the dedicated `medivault_web` schema (10 linked InnoDB tables with `ON DELETE CASCADE`) and executes `backend/sql/schema.sql` automatically if tables are absent.

---

## 4. System Architecture Overview

* **Presentation Layer (SPA):** `index.html`, `css/styles.css`, `js/api.js`, `js/app.js` — Vanilla HTML5/CSS3/ES6+ client with role-specific portals, live 15-minute PIN countdown, backend health badge, and `localStorage` demo fallback.
* **Application Layer (Java 26 SE):** `MediVaultServer.java` on port `8080` serving static assets and 11 JSON endpoints (`/api/status`, `/api/auth/login`, `/api/auth/register`, `/api/doctors`, `/api/admin/doctors`, `/api/consent/generate`, `/api/consent/active`, `/api/doctor/verify-pin`, `/api/records`, `/api/appointments`, `/api/audit`).
* **Data Layer (MySQL 8.0):** Normalized `medivault_web` database comprising `users`, `patients`, `doctors`, `admins`, `medical_records`, `prescriptions`, `medicines`, `consent_pins`, `appointments`, and `audit_logs`.

---

## 5. Keywords

`Electronic Health Records (EHR)` · `Patient Consent` · `One-Time PIN (OTP)` · `Role-Based Access Control (RBAC)` · `Java HttpServer` · `Data Access Object (DAO)` · `ACID Transactions` · `MySQL 8.0` · `Security Audit Ledger`
