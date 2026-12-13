/* ==========================================================================
   MediVault Web - Application Logic & State Engine
   Connected to Java REST Backend with MySQL (medivault_web)
   ========================================================================== */

// 2 Partner Hospitals & 5 Standard Clinical Departments
const INITIAL_HOSPITALS = [
  {
    hospitalId: 1,
    name: "MediCare City Hospital",
    location: "Kochi, Kerala",
    description: "Multi-Specialty Tertiary Care • 5 Specialty Departments"
  },
  {
    hospitalId: 2,
    name: "Apollo Metro Medical Center",
    location: "Trivandrum, Kerala",
    description: "Super-Specialty Institute • 24/7 Emergency & Outpatient Care"
  }
];

const CLINICAL_DEPARTMENTS = [
  { name: "Physician",  icon: "🩺", subtitle: "General Medicine" },
  { name: "Cardiac",    icon: "❤️", subtitle: "Heart & Vascular Care" },
  { name: "Gynecology", icon: "🤱", subtitle: "Women's Health" },
  { name: "Ortho",      icon: "🦴", subtitle: "Bone & Joint Care" },
  { name: "Nephrology", icon: "🫘", subtitle: "Kidney & Renal Care" }
];

// Initial Seed Data (Fallback for local offline demo)
const INITIAL_USERS = [
  {
    id: 1,
    name: "Aisha Menon",
    email: "patient@medivault.com",
    password: "pass123",
    role: "PATIENT",
    status: "APPROVED",
    patientCardId: "PA123456",
    dob: "1996-04-12",
    bloodGroup: "O+",
    allergies: "Penicillin"
  },
  {
    id: 2,
    name: "Dr. Nair",
    email: "doctor@medivault.com",
    password: "pass123",
    role: "DOCTOR",
    status: "APPROVED",
    hospitalId: 1,
    hospitalName: "MediCare City Hospital",
    department: "Physician",
    specialization: "General Physician",
    licenseNo: "DOC-1024"
  },
  {
    id: 3,
    name: "System Admin",
    email: "admin@medivault.com",
    password: "pass123",
    role: "ADMIN",
    status: "APPROVED"
  },
  {
    id: 4,
    name: "Dr. Sarah Jenkins",
    email: "sarah@medivault.com",
    password: "pass123",
    role: "DOCTOR",
    status: "PENDING",
    hospitalId: 2,
    hospitalName: "Apollo Metro Medical Center",
    department: "Cardiac",
    specialization: "Interventional Cardiologist",
    licenseNo: "DOC-9081"
  },
  {
    id: 5,
    name: "Allen",
    email: "allen@gmail.com",
    password: "allen123",
    role: "PATIENT",
    status: "APPROVED",
    patientCardId: "PA353535",
    dob: "2006-08-30",
    bloodGroup: "O+",
    allergies: "None recorded"
  },
  { id: 101, name: "Dr. Arjun Menon",      email: "arjun.cardiac@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "MediCare City Hospital",       department: "Cardiac",    specialization: "Senior Cardiologist",         licenseNo: "DOC-2102" },
  { id: 102, name: "Dr. Meera Iyer",       email: "meera.gyn@medivault.com",      password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "MediCare City Hospital",       department: "Gynecology", specialization: "Obstetrician & Gynecologist", licenseNo: "DOC-2103" },
  { id: 103, name: "Dr. Vikram Rao",       email: "vikram.ortho@medivault.com",   password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "MediCare City Hospital",       department: "Ortho",      specialization: "Orthopedic Surgeon",          licenseNo: "DOC-2104" },
  { id: 104, name: "Dr. Kavitha Das",      email: "kavitha.nephro@medivault.com", password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "MediCare City Hospital",       department: "Nephrology", specialization: "Consultant Nephrologist",     licenseNo: "DOC-2105" },
  { id: 105, name: "Dr. Rohan Kurian",     email: "rohan.physician@medivault.com",password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "Apollo Metro Medical Center", department: "Physician",  specialization: "Internal Medicine",           licenseNo: "DOC-3101" },
  { id: 106, name: "Dr. Priya Varma",      email: "priya.cardiac@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "Apollo Metro Medical Center", department: "Cardiac",    specialization: "Chief Cardiologist",          licenseNo: "DOC-3102" },
  { id: 107, name: "Dr. Anitha Krishnan",  email: "anitha.gyn@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "Apollo Metro Medical Center", department: "Gynecology", specialization: "Senior Gynecologist",         licenseNo: "DOC-3103" },
  { id: 108, name: "Dr. Siddharth Pillai", email: "siddharth.ortho@medivault.com",password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "Apollo Metro Medical Center", department: "Ortho",      specialization: "Joint & Spine Specialist",    licenseNo: "DOC-3104" },
  { id: 109, name: "Dr. Deepa Menon",      email: "deepa.nephro@medivault.com",   password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "Apollo Metro Medical Center", department: "Nephrology", specialization: "Renal Care Specialist",       licenseNo: "DOC-3105" }
];

const INITIAL_RECORDS = [
  {
    id: 101,
    patientId: 1,
    doctorId: 2,
    doctorName: "Dr. Nair",
    visitDate: "2026-07-12",
    diagnosis: "General Checkup",
    notes: "Routine health screening, vitals normal. Prescribed nutritional supplements.",
    medicines: [
      { name: "Multivitamin Complex", dosage: "1 Tablet", frequency: "Daily after breakfast" },
      { name: "Vitamin C 500mg", dosage: "1 Tablet", frequency: "Once daily" }
    ]
  }
];

const INITIAL_APPOINTMENTS = [
  {
    id: 1,
    patientId: 1,
    patientName: "Aisha Menon",
    doctorId: 2,
    doctorName: "Dr. Nair",
    date: "2026-09-25",
    timeSlot: "10:30 AM",
    reason: "Routine Follow-up Consultation",
    status: "APPROVED"
  }
];

const INITIAL_AUDIT = [
  {
    id: 1,
    patientId: 1,
    doctorId: 2,
    doctorName: "Dr. Nair",
    action: "VIEW_HISTORY",
    status: "SUCCESS",
    timestamp: new Date(Date.now() - 3600000).toLocaleString()
  }
];

// State Manager
const State = {
  currentUser: null,
  activeTimer: null,
  selectedPatientForDoctor: null,
  cachedDecryptedRecords: null,

  async init() {
    // Merge INITIAL_USERS and ensure seeded users are always present in localStorage
    let storedUsers = [];
    try {
      storedUsers = JSON.parse(localStorage.getItem("mv_users") || "[]");
    } catch (e) {
      storedUsers = [];
    }
    INITIAL_USERS.forEach(initU => {
      const existing = storedUsers.find(u => u.email.toLowerCase() === initU.email.toLowerCase());
      if (!existing) {
        storedUsers.push(initU);
      } else if (initU.role === "DOCTOR" && !existing.hospitalId) {
        existing.hospitalId = initU.hospitalId;
        existing.hospitalName = initU.hospitalName;
        existing.department = initU.department;
      }
    });
    localStorage.setItem("mv_users", JSON.stringify(storedUsers));

    if (!localStorage.getItem("mv_records")) {
      localStorage.setItem("mv_records", JSON.stringify(INITIAL_RECORDS));
    }
    if (!localStorage.getItem("mv_appointments")) {
      localStorage.setItem("mv_appointments", JSON.stringify(INITIAL_APPOINTMENTS));
    }
    if (!localStorage.getItem("mv_pins")) {
      localStorage.setItem("mv_pins", JSON.stringify({}));
    }
    if (!localStorage.getItem("mv_audit")) {
      localStorage.setItem("mv_audit", JSON.stringify(INITIAL_AUDIT));
    }

    // Check Java REST Backend
    if (typeof API !== "undefined") {
      await API.checkStatus();
      setInterval(() => API.checkStatus(), 12000);
    }

    // Check if session was saved
    const savedUser = sessionStorage.getItem("mv_current_user");
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
      this.renderDashboard();
    } else {
      this.showView("login-view");
    }
  },

  getUsers() { return JSON.parse(localStorage.getItem("mv_users") || "[]"); },
  setUsers(users) { localStorage.setItem("mv_users", JSON.stringify(users)); },

  getRecords() { return JSON.parse(localStorage.getItem("mv_records") || "[]"); },
  setRecords(records) { localStorage.setItem("mv_records", JSON.stringify(records)); },

  getAppointments() { return JSON.parse(localStorage.getItem("mv_appointments") || "[]"); },
  setAppointments(appts) { localStorage.setItem("mv_appointments", JSON.stringify(appts)); },

  getPins() { return JSON.parse(localStorage.getItem("mv_pins") || "{}"); },
  setPins(pins) { localStorage.setItem("mv_pins", JSON.stringify(pins)); },

  getAuditLogs() { return JSON.parse(localStorage.getItem("mv_audit") || "[]"); },
  addAuditLog(patientId, doctorId, doctorName, action, status) {
    const logs = this.getAuditLogs();
    logs.unshift({
      id: Date.now(),
      patientId,
      doctorId,
      doctorName,
      action,
      status,
      timestamp: new Date().toLocaleString()
    });
    localStorage.setItem("mv_audit", JSON.stringify(logs));
  },

  showView(viewId) {
    document.querySelectorAll(".view-section").forEach(v => v.classList.add("hidden"));
    const target = document.getElementById(viewId);
    if (target) target.classList.remove("hidden");
  },

  renderDashboard() {
    if (!this.currentUser) {
      this.showView("login-view");
      return;
    }

    switch (this.currentUser.role) {
      case "PATIENT":
        this.showView("patient-view");
        PatientPortal.render();
        break;
      case "DOCTOR":
        this.showView("doctor-view");
        DoctorPortal.render();
        break;
      case "ADMIN":
        this.showView("admin-view");
        AdminPortal.render();
        break;
      default:
        this.showView("login-view");
    }
  },

  logout() {
    if (this.activeTimer) {
      clearInterval(this.activeTimer);
      this.activeTimer = null;
    }
    this.currentUser = null;
    sessionStorage.removeItem("mv_current_user");
    this.showView("login-view");
    UI.showToast("Logged out successfully.", "info");
  }
};

// UI Notification Helper
const UI = {
  showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => toast.remove(), 300);
    }, 3800);
  },

  showDoctorApprovalNotice(name, email) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const alertBox = document.createElement("div");
    alertBox.className = "toast toast-warning";
    alertBox.style.maxWidth = "440px";
    alertBox.style.padding = "16px";
    alertBox.style.borderLeft = "5px solid #f59e0b";
    alertBox.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 6px; font-size: 0.95rem;">🩺 Doctor Account Pending Approval</div>
      <div style="font-size: 0.84rem; line-height: 1.45; margin-bottom: 12px; color: #334155;">
        Dr. <b>${name}</b> (${email}) has registered. In accordance with clinical compliance, doctor accounts require Administrator verification before medical records can be accessed.
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button id="btn-quick-approve-doc" class="btn btn-sm btn-success" style="font-size: 0.78rem; padding: 6px 12px; cursor: pointer;">
          ✓ Auto-Approve & Log In Now
        </button>
        <button id="btn-sign-admin" class="btn btn-sm btn-outline" style="font-size: 0.78rem; padding: 6px 12px; cursor: pointer;">
          🛡️ Sign In as Admin Demo
        </button>
      </div>
    `;
    container.appendChild(alertBox);

    alertBox.querySelector("#btn-quick-approve-doc")?.addEventListener("click", async () => {
      // 1. Approve locally
      const users = State.getUsers();
      const doc = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (doc) doc.status = "APPROVED";
      State.setUsers(users);

      // 2. Approve in Java backend if online
      if (typeof API !== "undefined" && API.isOnline && doc && doc.id) {
        try {
          await API.updateDoctorStatus(doc.id, "approve");
        } catch (e) {}
      }

      alertBox.remove();
      UI.showToast(`Dr. ${name} approved! Logging in...`, "success");
      const pass = doc ? doc.password : "pass123";
      await Auth.login(email, pass);
    });

    alertBox.querySelector("#btn-sign-admin")?.addEventListener("click", async () => {
      alertBox.remove();
      document.getElementById("login-email").value = "admin@medivault.com";
      document.getElementById("login-password").value = "pass123";
      await Auth.login("admin@medivault.com", "pass123");
    });

    setTimeout(() => {
      alertBox.style.opacity = "0";
      setTimeout(() => alertBox.remove(), 400);
    }, 14000);
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove("hidden");
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add("hidden");
  }
};

// ==========================================================================
// Authentication Engine
// ==========================================================================
const Auth = {
  async login(email, password) {
    const cleanEmail = (email || "").trim();
    const cleanPass = password || "";

    if (!cleanEmail || !cleanPass) {
      UI.showToast("Please enter both email and password.", "warning");
      return;
    }

    // 1. Try Java REST Backend (if online)
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const user = await API.login(cleanEmail, cleanPass);
        State.currentUser = user;
        sessionStorage.setItem("mv_current_user", JSON.stringify(user));

        // Keep local cache in sync so user works offline too
        const users = State.getUsers();
        const existingIdx = users.findIndex(u => u.email.toLowerCase() === cleanEmail.toLowerCase());
        const localUser = { ...user, password: cleanPass };
        if (existingIdx >= 0) users[existingIdx] = { ...users[existingIdx], ...localUser };
        else users.push(localUser);
        State.setUsers(users);

        UI.showToast(`Welcome back, ${user.name}! (Java Backend Connected)`, "success");
        State.renderDashboard();
        return;
      } catch (err) {
        // If doctor account is pending administrator approval
        if (err.message && err.message.toLowerCase().includes("pending")) {
          UI.showToast(err.message, "warning");
          UI.showDoctorApprovalNotice(cleanEmail, cleanEmail);
          return;
        }

        // Check if user was registered in localStorage while offline
        const localUsers = State.getUsers();
        const localUser = localUsers.find(u => u.email.toLowerCase() === cleanEmail.toLowerCase() && u.password === cleanPass);
        if (localUser) {
          if (localUser.status === "PENDING") {
            UI.showToast("Your Doctor registration is pending administrator approval.", "warning");
            UI.showDoctorApprovalNotice(localUser.name, localUser.email);
            return;
          }

          // Auto-sync this offline account to MySQL backend
          try {
            await API.register({
              role: localUser.role,
              name: localUser.name,
              email: localUser.email,
              password: localUser.password,
              patientCardId: localUser.patientCardId,
              dob: localUser.dob,
              bloodGroup: localUser.bloodGroup,
              allergies: localUser.allergies,
              specialization: localUser.specialization,
              licenseNo: localUser.licenseNo
            });
            const freshUser = await API.login(cleanEmail, cleanPass);
            State.currentUser = freshUser;
            sessionStorage.setItem("mv_current_user", JSON.stringify(freshUser));
            UI.showToast(`Welcome back, ${freshUser.name}! (Synced to MySQL)`, "success");
            State.renderDashboard();
            return;
          } catch (syncErr) {
            // Still allow login using local session
            State.currentUser = localUser;
            sessionStorage.setItem("mv_current_user", JSON.stringify(localUser));
            UI.showToast(`Welcome back, ${localUser.name}! (Local Session)`, "success");
            State.renderDashboard();
            return;
          }
        }

        UI.showToast(err.message || "Invalid email or password.", "error");
        return;
      }
    }

    // 2. LocalStorage Fallback Mode (Backend offline or direct file:// access)
    const users = State.getUsers();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail.toLowerCase() && u.password === cleanPass);

    if (!user) {
      UI.showToast("Invalid email or password. Please verify your credentials.", "error");
      return;
    }

    if (user.status === "PENDING") {
      UI.showToast("Your Doctor registration is pending administrator approval.", "warning");
      UI.showDoctorApprovalNotice(user.name, user.email);
      return;
    }

    State.currentUser = user;
    sessionStorage.setItem("mv_current_user", JSON.stringify(user));
    UI.showToast(`Welcome back, ${user.name}! (Local Mode)`, "success");
    State.renderDashboard();
  },

  async registerPatient(data) {
    const cleanCardId = (data.patientCardId || "").trim().toUpperCase();
    const idRegex = /^[A-Za-z]{2}\d{6}$/;
    if (!idRegex.test(cleanCardId)) {
      UI.showToast("Patient ID must be exactly 8 characters: 2 letters followed by 6 digits (e.g. PA123456).", "error");
      return false;
    }

    const cleanEmail = (data.email || "").trim();
    const newPatient = {
      id: Date.now(),
      name: data.name.trim(),
      email: cleanEmail,
      password: data.password,
      role: "PATIENT",
      status: "APPROVED",
      patientCardId: cleanCardId,
      dob: data.dob,
      bloodGroup: data.bloodGroup,
      allergies: data.allergies || "None recorded"
    };

    // 1. Attempt API Registration in MySQL
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const res = await API.register({
          role: "PATIENT",
          name: newPatient.name,
          email: newPatient.email,
          password: newPatient.password,
          patientCardId: newPatient.patientCardId,
          dob: newPatient.dob,
          bloodGroup: newPatient.bloodGroup,
          allergies: newPatient.allergies
        });
        if (res.userId) newPatient.id = res.userId;
      } catch (err) {
        if (err.message && err.message.toLowerCase().includes("already registered")) {
          UI.showToast(err.message, "error");
          return false;
        }
      }
    }

    // 2. Always persist to localStorage so patient can log in whether online or offline
    const users = State.getUsers();
    const existingIdx = users.findIndex(u => u.email.toLowerCase() === cleanEmail.toLowerCase());
    if (existingIdx >= 0) users[existingIdx] = newPatient;
    else users.push(newPatient);
    State.setUsers(users);

    // 3. Pre-fill login credentials on form
    const emailInput = document.getElementById("login-email");
    const passInput = document.getElementById("login-password");
    if (emailInput) emailInput.value = cleanEmail;
    if (passInput) passInput.value = data.password;

    UI.showToast(`Registration successful! Welcome to MediVault, ${data.name}. Logging you in...`, "success");

    // 4. Automatically log them in directly
    await this.login(cleanEmail, data.password);
    return true;
  },

  async registerDoctor(data) {
    const cleanEmail = (data.email || "").trim();
    const hospId = parseInt(data.hospitalId || "1");
    const hospObj = INITIAL_HOSPITALS.find(h => h.hospitalId === hospId) || INITIAL_HOSPITALS[0];
    const dept = (data.department || "Physician").trim();
    const newDoctor = {
      id: Date.now(),
      name: data.name.trim(),
      email: cleanEmail,
      password: data.password,
      role: "DOCTOR",
      status: "PENDING",
      hospitalId: hospId,
      hospitalName: hospObj.name,
      department: dept,
      specialization: (data.specialization || dept).trim(),
      licenseNo: (data.licenseNo || "").trim()
    };

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const res = await API.register({
          role: "DOCTOR",
          name: newDoctor.name,
          email: newDoctor.email,
          password: newDoctor.password,
          hospitalId: newDoctor.hospitalId,
          department: newDoctor.department,
          specialization: newDoctor.specialization,
          licenseNo: newDoctor.licenseNo
        });
        if (res.userId) newDoctor.id = res.userId;
      } catch (err) {
        if (err.message && err.message.toLowerCase().includes("already registered")) {
          UI.showToast(err.message, "error");
          return false;
        }
      }
    }

    // Save to localStorage
    const users = State.getUsers();
    const existingIdx = users.findIndex(u => u.email.toLowerCase() === cleanEmail.toLowerCase());
    if (existingIdx >= 0) users[existingIdx] = newDoctor;
    else users.push(newDoctor);
    State.setUsers(users);

    // Pre-fill login inputs
    const emailInput = document.getElementById("login-email");
    const passInput = document.getElementById("login-password");
    if (emailInput) emailInput.value = cleanEmail;
    if (passInput) passInput.value = data.password;

    State.showView("login-view");
    UI.showDoctorApprovalNotice(newDoctor.name, newDoctor.email);
    return true;
  }
};

const formatDoctorName = name => {
  const n = (name || "").trim();
  return n.toLowerCase().startsWith("dr.") ? n : `Dr. ${n}`;
};

// ==========================================================================
// Patient Portal
// ==========================================================================
const PatientPortal = {
  hospitalsList: [],
  hospitalDoctors: [],
  selectedHospital: null,
  selectedDepartment: null,

  async render() {
    const p = State.currentUser;
    if (!p) return;

    // Header info
    document.getElementById("patient-name-display").textContent = p.name;
    document.getElementById("patient-summary-display").textContent =
      `ID: ${p.patientCardId} | Blood: ${p.bloodGroup} | Allergies: ${p.allergies || "None"}`;

    // Profile Tab
    document.getElementById("prof-id").textContent = p.patientCardId;
    document.getElementById("prof-dob").textContent = p.dob || "Not set";
    document.getElementById("prof-blood").textContent = p.bloodGroup || "Not set";
    document.getElementById("prof-allergies").textContent = p.allergies || "None recorded";
    document.getElementById("prof-email").textContent = p.email;

    // Load 2 Hospitals for Find Hospital & Book tab
    await this.loadHospitals("");

    // Check existing consent PIN
    await this.checkActivePin();

    // Render bookings & audit ledger
    await this.renderAppointments();
    await this.renderAuditLedger();
  },

  async loadHospitals(searchQuery = "") {
    const container = document.getElementById("hospital-cards-container");
    if (!container) return;

    let hospitals = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        hospitals = await API.getHospitals(searchQuery);
      } catch (e) {
        hospitals = [];
      }
    }

    if (!hospitals || hospitals.length === 0) {
      const q = (searchQuery || "").toLowerCase().trim();
      hospitals = INITIAL_HOSPITALS.filter(h =>
        !q || h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q)
      );
    }

    this.hospitalsList = hospitals;

    if (hospitals.length === 0) {
      container.innerHTML = `<p class="text-muted" style="grid-column: 1 / -1; padding: 14px 0;">No matching hospital found. Try searching "MediCare", "Apollo", "Kochi", or "Trivandrum".</p>`;
      return;
    }

    container.innerHTML = hospitals.map(h => {
      const isSelected = this.selectedHospital && this.selectedHospital.hospitalId === h.hospitalId;
      return `
        <div class="hospital-card ${isSelected ? "selected" : ""}" onclick="PatientPortal.selectHospital(${h.hospitalId})">
          <div class="hospital-card-title">🏥 ${h.name}</div>
          <div class="hospital-card-loc">📍 ${h.location}</div>
          <div class="hospital-card-desc">${h.description || "5 Specialty Departments"}</div>
        </div>
      `;
    }).join("");
  },

  async selectHospital(hospitalId) {
    const hospital = this.hospitalsList.find(h => h.hospitalId === hospitalId)
      || INITIAL_HOSPITALS.find(h => h.hospitalId === hospitalId);
    if (!hospital) return;

    this.selectedHospital = hospital;
    this.selectedDepartment = null;

    // Highlight selected hospital card
    const searchVal = document.getElementById("hospital-search-input")?.value || "";
    await this.loadHospitals(searchVal);

    // Fetch approved doctors in this hospital
    let docs = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        docs = await API.getDoctors(hospital.hospitalId, "");
      } catch (e) {
        docs = [];
      }
    }
    if (!docs || docs.length === 0) {
      docs = State.getUsers().filter(
        u => u.role === "DOCTOR" && u.status === "APPROVED" && parseInt(u.hospitalId || 1) === hospital.hospitalId
      );
    }
    this.hospitalDoctors = docs;

    // Show Step 2: 5 Departments in this hospital
    document.getElementById("selected-hospital-name-label").textContent = hospital.name;
    document.getElementById("department-selection-section").classList.remove("hidden");
    document.getElementById("booking-form").classList.add("hidden");

    this.renderDepartments();
  },

  renderDepartments() {
    const container = document.getElementById("department-cards-container");
    if (!container) return;

    container.innerHTML = CLINICAL_DEPARTMENTS.map(dept => {
      const count = this.hospitalDoctors.filter(
        d => (d.department || "Physician").toLowerCase() === dept.name.toLowerCase()
      ).length;
      const isSelected = this.selectedDepartment === dept.name;

      return `
        <div class="department-card ${isSelected ? "selected" : ""}" onclick="PatientPortal.selectDepartment('${dept.name}')">
          <div class="department-icon">${dept.icon}</div>
          <div class="department-name">${dept.name}</div>
          <div class="department-sub">${dept.subtitle}</div>
          <div style="margin-top: 6px;">
            <span class="badge ${count > 0 ? "badge-success" : "badge-warning"}">${count} Doctor${count === 1 ? "" : "s"}</span>
          </div>
        </div>
      `;
    }).join("");
  },

  selectDepartment(deptName) {
    this.selectedDepartment = deptName;
    this.renderDepartments();

    const matchingDocs = this.hospitalDoctors.filter(
      d => (d.department || "Physician").toLowerCase() === deptName.toLowerCase()
    );

    const select = document.getElementById("booking-doctor-select");
    const form = document.getElementById("booking-form");
    document.getElementById("selected-dept-name-label").textContent =
      `${deptName} (${this.selectedHospital ? this.selectedHospital.name : ""})`;

    if (matchingDocs.length === 0) {
      select.innerHTML = '<option value="">No approved doctors currently in this department</option>';
    } else {
      select.innerHTML = matchingDocs.map(doc =>
        `<option value="${doc.id}">${formatDoctorName(doc.name)} — ${doc.specialization}</option>`
      ).join("");
    }

    form.classList.remove("hidden");
  },

  async generateConsentPin() {
    const p = State.currentUser;

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const res = await API.generatePin(p.id);
        UI.showToast("New 15-minute Consent PIN generated! (Saved in MySQL)", "success");
        this.startCountdown(res.expiresAt, res.pin);
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
      }
    }

    // Fallback
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;
    const pins = State.getPins();
    pins[p.id] = { pin, expiresAt };
    State.setPins(pins);

    UI.showToast("New 15-minute Consent PIN generated!", "success");
    this.startCountdown(expiresAt, pin);
  },

  async checkActivePin() {
    const p = State.currentUser;

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const res = await API.getActivePin(p.id);
        if (res.hasActivePin && res.expiresAt > Date.now()) {
          this.startCountdown(res.expiresAt, res.pin);
          return;
        } else {
          document.getElementById("active-pin-box").classList.add("hidden");
          document.getElementById("no-pin-box").classList.remove("hidden");
          return;
        }
      } catch (err) {
        console.warn("Could not fetch active pin:", err);
      }
    }

    // Fallback
    const pins = State.getPins();
    const pinData = pins[p.id];
    if (pinData && pinData.expiresAt > Date.now()) {
      this.startCountdown(pinData.expiresAt, pinData.pin);
    } else {
      document.getElementById("active-pin-box").classList.add("hidden");
      document.getElementById("no-pin-box").classList.remove("hidden");
    }
  },

  startCountdown(expiresAt, pin) {
    if (State.activeTimer) clearInterval(State.activeTimer);

    document.getElementById("display-pin-code").textContent = pin;
    document.getElementById("active-pin-box").classList.remove("hidden");
    document.getElementById("no-pin-box").classList.add("hidden");

    const timerElem = document.getElementById("pin-countdown-timer");

    const updateTimer = () => {
      const remainingMs = expiresAt - Date.now();
      if (remainingMs <= 0) {
        clearInterval(State.activeTimer);
        document.getElementById("active-pin-box").classList.add("hidden");
        document.getElementById("no-pin-box").classList.remove("hidden");
        UI.showToast("Consent PIN has expired. Generate a new one when needed.", "warning");
        return;
      }

      const totalSec = Math.floor(remainingMs / 1000);
      const min = Math.floor(totalSec / 60);
      const sec = totalSec % 60;
      timerElem.textContent = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;

      if (min < 3) {
        timerElem.classList.add("urgent");
      } else {
        timerElem.classList.remove("urgent");
      }
    };

    updateTimer();
    State.activeTimer = setInterval(updateTimer, 1000);
  },

  async bookAppointment(doctorId, date, timeSlot, reason) {
    const p = State.currentUser;

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        await API.bookAppointment({
          patientId: p.id,
          doctorId: parseInt(doctorId),
          date,
          timeSlot,
          reason
        });
        UI.showToast("Consultation booked! (Saved in MySQL)", "success");
        await this.renderAppointments();
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    // Fallback
    const doctor = State.getUsers().find(u => u.id === parseInt(doctorId));
    if (!doctor) {
      UI.showToast("Please select a valid doctor.", "error");
      return;
    }

    const appts = State.getAppointments();
    appts.push({
      id: Date.now(),
      patientId: p.id,
      patientName: p.name,
      doctorId: doctor.id,
      doctorName: formatDoctorName(doctor.name),
      hospitalName: doctor.hospitalName || (this.selectedHospital ? this.selectedHospital.name : "MediCare City Hospital"),
      department: doctor.department || this.selectedDepartment || "Physician",
      date,
      timeSlot,
      reason,
      status: "PENDING"
    });

    State.setAppointments(appts);
    UI.showToast("Consultation request submitted! Awaiting doctor approval.", "success");
    this.renderAppointments();
  },

  async renderAppointments() {
    const listElem = document.getElementById("patient-appointments-list");
    if (!listElem) return;
    const p = State.currentUser;

    let appts = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        appts = await API.getAppointments(p.id, null);
      } catch (e) {
        appts = State.getAppointments().filter(a => a.patientId === p.id);
      }
    } else {
      appts = State.getAppointments().filter(a => a.patientId === p.id);
    }

    if (appts.length === 0) {
      listElem.innerHTML = `<p class="text-muted text-center" style="padding: 20px;">No scheduled consultations yet.</p>`;
      return;
    }

    listElem.innerHTML = appts.map(a => `
      <div class="record-item">
        <div>
          <div class="record-item-title">${formatDoctorName(a.doctorName)} ${a.department ? `<span class="badge badge-primary">${a.department}</span>` : ""}</div>
          <div class="record-item-sub">${a.hospitalName ? `🏥 ${a.hospitalName} • ` : ""}📅 ${a.date || a.appointmentDate} at ${a.timeSlot} — <em>${a.reason || "General Checkup"}</em></div>
        </div>
        <span class="badge badge-${a.status === 'APPROVED' ? 'success' : (a.status === 'DECLINED' ? 'danger' : 'warning')}">
          ${a.status}
        </span>
      </div>
    `).join("");
  },

  async renderAuditLedger() {
    const tableBody = document.getElementById("patient-audit-table-body");
    if (!tableBody) return;
    const p = State.currentUser;

    let logs = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        logs = await API.getAuditLogs(p.id);
      } catch (e) {
        logs = State.getAuditLogs().filter(l => l.patientId === p.id);
      }
    } else {
      logs = State.getAuditLogs().filter(l => l.patientId === p.id);
    }

    if (logs.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="4" class="text-muted text-center">No historical access events recorded.</td></tr>`;
      return;
    }

    tableBody.innerHTML = logs.map(l => `
      <tr>
        <td><strong>${l.doctorName}</strong></td>
        <td><code>${l.actionType || l.action}</code></td>
        <td>
          <span class="badge badge-${l.status === 'SUCCESS' ? 'success' : 'danger'}">
            ${l.status === 'SUCCESS' ? '✓ Granted' : '✕ Denied'}
          </span>
        </td>
        <td class="text-muted">${l.accessTime || l.timestamp}</td>
      </tr>
    `).join("");
  }
};

// ==========================================================================
// Doctor Portal
// ==========================================================================
const DoctorPortal = {
  async render() {
    const d = State.currentUser;
    if (!d) return;

    document.getElementById("doctor-name-display").textContent = formatDoctorName(d.name);
    document.getElementById("doctor-summary-display").textContent =
      `${d.hospitalName || "MediCare City Hospital"} • ${d.department || "Physician"} (${d.specialization}) | License: ${d.licenseNo}`;

    // Doctor Profile Details Tab
    document.getElementById("doc-prof-name").textContent = formatDoctorName(d.name);
    const hospEl = document.getElementById("doc-prof-hospital");
    if (hospEl) hospEl.textContent = `${d.hospitalName || "MediCare City Hospital"} (${d.department || "Physician"})`;
    document.getElementById("doc-prof-spec").textContent = d.specialization;
    document.getElementById("doc-prof-license").textContent = d.licenseNo;
    document.getElementById("doc-prof-email").textContent = d.email;

    this.renderPatientCatalog();
    await this.renderDoctorSchedule();
  },

  renderPatientCatalog(searchQuery = "") {
    const container = document.getElementById("doctor-patients-catalog");
    if (!container) return;

    let patients = State.getUsers().filter(u => u.role === "PATIENT");
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      patients = patients.filter(p => p.name.toLowerCase().includes(q) || (p.patientCardId && p.patientCardId.toLowerCase().includes(q)));
    }

    if (patients.length === 0) {
      container.innerHTML = `<p class="text-muted text-center" style="padding: 24px;">No matching patient records found.</p>`;
      return;
    }

    container.innerHTML = patients.map(p => `
      <div class="record-item" onclick="DoctorPortal.openConsentPrompt(${p.id})">
        <div>
          <div class="record-item-title">${p.name} <span class="badge badge-primary">${p.patientCardId}</span></div>
          <div class="record-item-sub">Blood: ${p.bloodGroup} | Allergies: ${p.allergies} | DOB: ${p.dob}</div>
        </div>
        <button class="btn btn-sm btn-primary">🔒 Decrypt History</button>
      </div>
    `).join("");
  },

  openConsentPrompt(patientId) {
    const patient = State.getUsers().find(u => u.id === patientId);
    if (!patient) return;
    State.selectedPatientForDoctor = patient;

    document.getElementById("consent-modal-patient-name").textContent = `${patient.name} (${patient.patientCardId})`;
    document.getElementById("consent-pin-input").value = "";
    UI.openModal("consent-modal");
  },

  async verifyConsentPin() {
    const patient = State.selectedPatientForDoctor;
    const doctor = State.currentUser;
    const inputPin = document.getElementById("consent-pin-input").value.trim();

    if (!inputPin) {
      UI.showToast("Please enter the 6-digit Consent PIN.", "warning");
      return;
    }

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const res = await API.doctorVerifyPin(doctor.id, patient.patientCardId, inputPin);
        UI.closeModal("consent-modal");
        UI.showToast("PIN verified! Decrypted records from MySQL database.", "success");
        State.cachedDecryptedRecords = res.records;
        this.openDecryptedVault(res.patient, res.records);
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    // Fallback
    const pins = State.getPins();
    const pinData = pins[patient.id];
    const isValid = pinData && pinData.pin === inputPin && pinData.expiresAt > Date.now();

    if (isValid) {
      State.addAuditLog(patient.id, doctor.id, "Dr. " + doctor.name, "VIEW_HISTORY", "SUCCESS");
      UI.closeModal("consent-modal");
      UI.showToast("PIN verified! Decrypting patient vault...", "success");
      this.openDecryptedVault(patient);
    } else {
      State.addAuditLog(patient.id, doctor.id, "Dr. " + doctor.name, "VIEW_HISTORY", "FAILED");
      UI.showToast("Invalid or expired Consent PIN. Request a new PIN from the patient.", "error");
    }
  },

  openDecryptedVault(patient, preloadedRecords) {
    document.getElementById("vault-patient-title").textContent = `🔒 Decrypted Vault: ${patient.name}`;
    document.getElementById("vault-patient-sub").textContent =
      `ID: ${patient.patientCardId} | Blood: ${patient.bloodGroup} | Allergies: ${patient.allergies}`;

    this.renderDecryptedTimeline(patient.id, preloadedRecords);
    UI.openModal("vault-modal");
  },

  async renderDecryptedTimeline(patientId, recordsList) {
    const container = document.getElementById("vault-records-timeline");
    if (!container) return;

    let records = recordsList;
    if (!records) {
      if (typeof API !== "undefined" && API.isOnline) {
        try {
          records = await API.getRecords(patientId);
        } catch (e) {
          records = State.getRecords().filter(r => r.patientId === patientId);
        }
      } else {
        records = State.getRecords().filter(r => r.patientId === patientId);
      }
    }

    if (!records || records.length === 0) {
      container.innerHTML = `<p class="text-muted text-center" style="padding: 24px;">No historical visits recorded for this patient.</p>`;
      return;
    }

    container.innerHTML = records.map(r => `
      <div style="background: #f8fafc; border: 1px solid var(--border); border-radius: 12px; padding: 16px; margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <strong style="color: var(--dark);">${r.diagnosis}</strong>
          <span class="text-muted" style="font-size: 0.82rem;">📅 ${r.visitDate} (${r.doctorName})</span>
        </div>
        <p style="font-size: 0.88rem; color: #475569; margin-bottom: 10px;">${r.notes}</p>
        ${r.medicines && r.medicines.length ? `
          <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px;">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--primary); text-transform: uppercase;">Prescribed Medication</div>
            <ul style="padding-left: 18px; margin-top: 4px; font-size: 0.84rem;">
              ${r.medicines.map(m => `<li><strong>${m.name}</strong> — ${m.dosage} (${m.frequency})</li>`).join("")}
            </ul>
          </div>
        ` : ''}
      </div>
    `).join("");
  },

  async saveNewVisitRecord(diagnosis, notes, medicineList) {
    const patient = State.selectedPatientForDoctor;
    const doctor = State.currentUser;

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        await API.addRecord({
          patientId: patient.id,
          doctorId: doctor.id,
          visitDate: new Date().toISOString().split('T')[0],
          diagnosis,
          notes,
          instructions: "Follow prescribed instructions",
          medicines: medicineList
        });

        UI.showToast("Visit record and prescription saved in MySQL database!", "success");
        UI.closeModal("add-record-modal");
        const updated = await API.getRecords(patient.id);
        this.renderDecryptedTimeline(patient.id, updated);
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    // Fallback
    const records = State.getRecords();
    const newRecord = {
      id: Date.now(),
      patientId: patient.id,
      doctorId: doctor.id,
      doctorName: "Dr. " + doctor.name,
      visitDate: new Date().toISOString().split('T')[0],
      diagnosis,
      notes,
      medicines: medicineList
    };

    records.unshift(newRecord);
    State.setRecords(records);

    State.addAuditLog(patient.id, doctor.id, "Dr. " + doctor.name, "ADD_VISIT_RECORD", "SUCCESS");

    UI.showToast("Visit record and prescription saved successfully!", "success");
    UI.closeModal("add-record-modal");
    this.renderDecryptedTimeline(patient.id);
  },

  async renderDoctorSchedule() {
    const container = document.getElementById("doctor-schedule-list");
    if (!container) return;
    const d = State.currentUser;

    let appts = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        appts = await API.getAppointments(null, d.id);
      } catch (e) {
        appts = State.getAppointments().filter(a => a.doctorId === d.id);
      }
    } else {
      appts = State.getAppointments().filter(a => a.doctorId === d.id);
    }

    if (appts.length === 0) {
      container.innerHTML = `<p class="text-muted text-center" style="padding: 24px;">No appointment requests scheduled.</p>`;
      return;
    }

    container.innerHTML = appts.map(a => `
      <div class="record-item">
        <div>
          <div class="record-item-title">${a.patientName}</div>
          <div class="record-item-sub">📅 ${a.date || a.appointmentDate} at ${a.timeSlot} — <em>${a.reason || "Consultation"}</em></div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          ${a.status === 'PENDING' ? `
            <button class="btn btn-sm btn-success" onclick="DoctorPortal.updateAppointmentStatus(${a.id || a.appointmentId}, 'APPROVED')">Approve</button>
            <button class="btn btn-sm btn-danger" onclick="DoctorPortal.updateAppointmentStatus(${a.id || a.appointmentId}, 'DECLINED')">Decline</button>
          ` : `
            <span class="badge badge-${a.status === 'APPROVED' ? 'success' : 'danger'}">${a.status}</span>
          `}
        </div>
      </div>
    `).join("");
  },

  async updateAppointmentStatus(apptId, status) {
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        await API.updateAppointmentStatus(apptId, status);
        UI.showToast(`Appointment ${status.toLowerCase()}! (MySQL updated)`, "success");
        await this.renderDoctorSchedule();
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    // Fallback
    const appts = State.getAppointments();
    const appt = appts.find(a => a.id === apptId);
    if (appt) {
      appt.status = status;
      State.setAppointments(appts);
      UI.showToast(`Appointment ${status.toLowerCase()}!`, "success");
      this.renderDoctorSchedule();
    }
  }
};

// ==========================================================================
// Admin Portal
// ==========================================================================
const AdminPortal = {
  async render() {
    await this.renderPendingDoctors();
    await this.renderActiveDoctors();
    this.renderPatientsList();
  },

  async renderPendingDoctors() {
    const container = document.getElementById("admin-pending-doctors");
    if (!container) return;

    let pending = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const allDocs = await API.getAdminDoctors();
        pending = allDocs.filter(d => d.status === "PENDING");
      } catch (e) {
        pending = State.getUsers().filter(u => u.role === "DOCTOR" && u.status === "PENDING");
      }
    } else {
      pending = State.getUsers().filter(u => u.role === "DOCTOR" && u.status === "PENDING");
    }

    if (pending.length === 0) {
      container.innerHTML = `<p class="text-muted text-center" style="padding: 24px;">No pending doctor registration requests.</p>`;
      return;
    }

    container.innerHTML = pending.map(doc => `
      <div class="record-item">
        <div>
          <div class="record-item-title">${formatDoctorName(doc.name)} <span class="badge badge-primary">${doc.department || "Physician"}</span></div>
          <div class="record-item-sub">🏥 ${doc.hospitalName || "MediCare City Hospital"} | Spec: <strong>${doc.specialization}</strong> | License: <strong>${doc.licenseNo}</strong> | Email: ${doc.email}</div>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-sm btn-success" onclick="AdminPortal.approveDoctor(${doc.id})">Approve Doctor</button>
          <button class="btn btn-sm btn-danger" onclick="AdminPortal.declineDoctor(${doc.id})">Decline</button>
        </div>
      </div>
    `).join("");
  },

  async approveDoctor(doctorId) {
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        await API.updateDoctorStatus(doctorId, "APPROVE");
        UI.showToast(`Doctor account approved in MySQL database!`, "success");
        await this.render();
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    // Fallback
    const users = State.getUsers();
    const doc = users.find(u => u.id === doctorId);
    if (doc) {
      doc.status = "APPROVED";
      State.setUsers(users);
      UI.showToast(`Dr. ${doc.name} has been approved!`, "success");
      this.render();
    }
  },

  async declineDoctor(doctorId) {
    if (!confirm("Are you sure you want to decline this doctor registration?")) return;

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        await API.updateDoctorStatus(doctorId, "DECLINE");
        UI.showToast("Doctor registration declined in MySQL database.", "info");
        await this.render();
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    // Fallback
    let users = State.getUsers();
    users = users.filter(u => u.id !== doctorId);
    State.setUsers(users);
    UI.showToast("Doctor registration declined and removed.", "info");
    this.render();
  },

  async renderActiveDoctors() {
    const container = document.getElementById("admin-active-doctors");
    if (!container) return;

    let doctors = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const allDocs = await API.getAdminDoctors();
        doctors = allDocs.filter(d => d.status === "APPROVED");
      } catch (e) {
        doctors = State.getUsers().filter(u => u.role === "DOCTOR" && u.status === "APPROVED");
      }
    } else {
      doctors = State.getUsers().filter(u => u.role === "DOCTOR" && u.status === "APPROVED");
    }

    container.innerHTML = doctors.map(d => `
      <div class="record-item">
        <div>
          <div class="record-item-title">${formatDoctorName(d.name)} <span class="badge badge-success">Active</span> <span class="badge badge-primary">${d.department || "Physician"}</span></div>
          <div class="record-item-sub">🏥 ${d.hospitalName || "MediCare City Hospital"} | Spec: ${d.specialization} | License: ${d.licenseNo} | Email: ${d.email}</div>
        </div>
      </div>
    `).join("");
  },

  renderPatientsList() {
    const container = document.getElementById("admin-registered-patients");
    if (!container) return;

    const patients = State.getUsers().filter(u => u.role === "PATIENT");
    container.innerHTML = patients.map(p => `
      <div class="record-item">
        <div>
          <div class="record-item-title">${p.name} <span class="badge badge-primary">${p.patientCardId}</span></div>
          <div class="record-item-sub">DOB: ${p.dob} | Blood: ${p.bloodGroup} | Allergies: ${p.allergies} | Email: ${p.email}</div>
        </div>
      </div>
    `).join("");
  }
};

// ==========================================================================
// Initialization & Event Listeners
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  State.init();

  // Tab switching helper
  document.querySelectorAll(".nav-tabs").forEach(tabContainer => {
    tabContainer.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        const parent = btn.closest(".dashboard-card");
        
        parent.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        parent.querySelectorAll(".tab-pane").forEach(p => p.classList.add("hidden"));

        btn.classList.add("active");
        const targetPane = document.getElementById(targetId);
        if (targetPane) targetPane.classList.remove("hidden");
      });
    });
  });

  // Login Form
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async e => {
      e.preventDefault();
      const email = document.getElementById("login-email").value;
      const pass = document.getElementById("login-password").value;
      await Auth.login(email, pass);
    });
  }

  // Demo Login Buttons
  document.querySelectorAll(".btn-demo").forEach(btn => {
    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email");
      const pass = btn.getAttribute("data-pass");
      document.getElementById("login-email").value = email;
      document.getElementById("login-password").value = pass;
      await Auth.login(email, pass);
    });
  });

  // Toggle Role in Registration
  const roleSelect = document.getElementById("reg-role");
  if (roleSelect) {
    roleSelect.addEventListener("change", () => {
      const isPatient = roleSelect.value === "PATIENT";
      document.getElementById("patient-fields").classList.toggle("hidden", !isPatient);
      document.getElementById("doctor-fields").classList.toggle("hidden", isPatient);
    });
  }

  // Registration Form Submit
  const regForm = document.getElementById("registration-form");
  if (regForm) {
    regForm.addEventListener("submit", async e => {
      e.preventDefault();
      const role = document.getElementById("reg-role").value;
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const password = document.getElementById("reg-password").value;

      if (!name || !email || !password) {
        UI.showToast("Please fill in all general fields.", "warning");
        return;
      }

      if (role === "PATIENT") {
        const cardId = document.getElementById("reg-card-id").value.trim();
        const dob = document.getElementById("reg-dob").value;
        const blood = document.getElementById("reg-blood").value;
        const allergies = document.getElementById("reg-allergies").value.trim();

        if (!cardId || !dob || !blood) {
          UI.showToast("Patient ID, Date of Birth, and Blood Group are required.", "warning");
          return;
        }

        await Auth.registerPatient({ name, email, password, patientCardId: cardId, dob, bloodGroup: blood, allergies });
      } else {
        const hospitalId = document.getElementById("reg-hospital")?.value || "1";
        const department = document.getElementById("reg-department")?.value || "Physician";
        const spec = document.getElementById("reg-spec").value.trim();
        const license = document.getElementById("reg-license").value.trim();

        if (!spec || !license) {
          UI.showToast("Specialization and License Number are required.", "warning");
          return;
        }

        await Auth.registerDoctor({ name, email, password, hospitalId, department, specialization: spec, licenseNo: license });
      }
    });
  }

  // Patient: Generate Consent PIN button
  const genPinBtn = document.getElementById("btn-generate-pin");
  if (genPinBtn) {
    genPinBtn.addEventListener("click", () => PatientPortal.generateConsentPin());
  }

  // Patient: Search Hospitals live
  const hospitalSearch = document.getElementById("hospital-search-input");
  if (hospitalSearch) {
    hospitalSearch.addEventListener("input", e => {
      PatientPortal.loadHospitals(e.target.value);
    });
  }

  // Patient: Book Appointment Form
  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", async e => {
      e.preventDefault();
      const docId = document.getElementById("booking-doctor-select").value;
      const date = document.getElementById("booking-date").value;
      const timeSlot = document.getElementById("booking-time").value;
      const reason = document.getElementById("booking-reason").value.trim();

      if (!docId || !date || !timeSlot || !reason) {
        UI.showToast("Please select a hospital, department, doctor, and complete all fields.", "warning");
        return;
      }

      await PatientPortal.bookAppointment(docId, date, timeSlot, reason);
      bookingForm.reset();
    });
  }

  // Doctor: Search Patients
  const patientSearch = document.getElementById("doctor-patient-search");
  if (patientSearch) {
    patientSearch.addEventListener("input", e => {
      DoctorPortal.renderPatientCatalog(e.target.value);
    });
  }

  // Doctor: Verify Consent PIN submit
  const verifyPinBtn = document.getElementById("btn-verify-pin");
  if (verifyPinBtn) {
    verifyPinBtn.addEventListener("click", () => DoctorPortal.verifyConsentPin());
  }

  // Doctor: Add Medicine Item Row in Add Record Modal
  const addMedRowBtn = document.getElementById("btn-add-medicine-row");
  if (addMedRowBtn) {
    addMedRowBtn.addEventListener("click", () => {
      const container = document.getElementById("prescribed-meds-container");
      const row = document.createElement("div");
      row.className = "medicine-entry-row";
      row.style.cssText = "display: grid; grid-template-columns: 2fr 1fr 1fr auto; gap: 8px; margin-bottom: 8px;";
      row.innerHTML = `
        <input type="text" class="form-control med-name" placeholder="Medicine Name" required>
        <input type="text" class="form-control med-dosage" placeholder="Dosage (e.g. 500mg)" required>
        <input type="text" class="form-control med-freq" placeholder="Frequency" required>
        <button type="button" class="btn btn-sm btn-danger" onclick="this.parentElement.remove()">✕</button>
      `;
      container.appendChild(row);
    });
  }

  // Doctor: Save Visit Record Submit
  const addRecordForm = document.getElementById("add-record-form");
  if (addRecordForm) {
    addRecordForm.addEventListener("submit", async e => {
      e.preventDefault();
      const diagnosis = document.getElementById("record-diagnosis").value.trim();
      const notes = document.getElementById("record-notes").value.trim();

      const medicineRows = document.querySelectorAll(".medicine-entry-row");
      const medicines = [];
      medicineRows.forEach(row => {
        const name = row.querySelector(".med-name").value.trim();
        const dosage = row.querySelector(".med-dosage").value.trim();
        const frequency = row.querySelector(".med-freq").value.trim();
        if (name) medicines.push({ name, dosage, frequency });
      });

      await DoctorPortal.saveNewVisitRecord(diagnosis, notes, medicines);
      addRecordForm.reset();
      document.getElementById("prescribed-meds-container").innerHTML = "";
    });
  }
});
