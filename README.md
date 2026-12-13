# MediVault Web Application & Java REST Backend

A secure, consent-driven healthcare portal designed for desktop and mobile browsers, powered by a **Java REST Backend** and **MySQL database**.

---

## ⚡ Quick Start: 1-Click Launch Full-Stack

To run the entire full-stack application (Java Backend + Web Portal):
1. **Start MySQL**: Make sure the `MySQL80` service is running (in Windows Services or MySQL Workbench).
2. **Double-click** `start_fullstack.bat` in the project root.
3. The Java server will compile, launch on `http://localhost:8080`, and open the portal automatically in your browser!

> [!NOTE]
> **Dedicated Database Isolation**:
> The backend connects to an independent, dedicated MySQL database named **`medivault_web`**. It will **never** touch or interfere with your desktop app's `medivault` database.
> The server automatically creates `medivault_web` and initializes the tables and seed data upon startup.

---

## 🏗️ Project Architecture

```
medivault-web/
├── backend/
│   ├── build_and_run.bat        # Compiles Java and starts REST API server
│   ├── setup_database.bat       # Manual MySQL schema runner (optional)
│   ├── lib/
│   │   ├── mysql-connector-j-26.7.0.jar
│   │   └── gson-2.13.2.jar
│   ├── sql/
│   │   └── schema.sql           # Database schema for 'medivault_web'
│   └── src/com/medivault/
│       ├── MediVaultServer.java # Main HTTP Server (REST API on port 8080)
│       ├── model/               # User, Patient, Doctor, Admin, MedicalRecord...
│       ├── dao/                 # UserDAO, PatientDAO, DoctorDAO, MedicalRecordDAO...
│       └── util/                # DBConnection.java (Auto-database initializer)
├── css/
│   └── styles.css               # Responsive styling + connection status badge
├── js/
│   ├── api.js                   # REST client communicating with Java Backend
│   └── app.js                   # Application state, UI event handling & fallbacks
├── index.html                   # MediVault Web Portal
├── start_fullstack.bat          # 1-Click launcher for Java Server & Web App
└── README.md
```

---

## 🌐 Java REST API Endpoints (Port 8080)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/status` | Server health, Java version, and database name |
| `POST` | `/api/auth/login` | Authenticate user credentials against MySQL |
| `POST` | `/api/auth/register` | Register new Patient or Doctor |
| `GET` | `/api/doctors` | List approved doctors |
| `GET` | `/api/admin/doctors` | Admin list of all doctors with approval status |
| `POST` | `/api/admin/doctors` | Approve or decline doctor registration |
| `POST` | `/api/consent/generate` | Generate dynamic 15-minute OTP PIN for patient |
| `GET` | `/api/consent/active` | Check active consent PIN and remaining countdown |
| `POST` | `/api/doctor/verify-pin` | Doctor decrypts patient medical history with PIN |
| `GET` | `/api/records` | Fetch patient medical records, diagnosis, and prescriptions |
| `POST` | `/api/records` | Save new diagnosis and issued medicines to MySQL |
| `GET` | `/api/appointments` | Get scheduled consultations for patient or doctor |
| `POST` | `/api/appointments` | Book consultation or update status (APPROVED/DECLINED) |
| `GET` | `/api/audit` | View security decryption audit trail |

---

## 🔑 Demo Logins Included
* **Patient**: `patient@medivault.com` / `pass123`
* **Doctor**: `doctor@medivault.com` / `pass123`
* **Admin**: `admin@medivault.com` / `pass123`

---

## ✨ Features
- **Java 26 Backend**: Zero external build tool dependencies; compiles directly with `javac`.
- **Database Isolation**: Uses `medivault_web` database with automatic creation and seeding.
- **Dynamic 15-Minute Consent PIN**: Patient generates a temporary 6-digit OTP stored in MySQL with countdown expiry.
- **Doctor Approval Workflow**: Doctors start in `PENDING` state; Admins approve/decline registrations.
- **Security Audit Ledger**: Logs every decryption attempt (successful or denied) with practitioner details and timestamps.
- **Hybrid Connection Resilience**: If the Java backend is active, the app saves directly to MySQL; if offline, it notifies the user and provides smooth demo fallback.
