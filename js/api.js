/* ==========================================================================
   MediVault Web - Java REST API Client
   Connects frontend to the Java Backend running on port 8080.
   Target Database: medivault_web (Dedicated isolated database)
   ========================================================================== */

const API = {
  BASE_URL: (window.location.protocol === "http:" || window.location.protocol === "https:") && (window.location.port === "8080" || window.location.port === "")
    ? window.location.origin + "/api"
    : "http://localhost:8080/api",
  isOnline: false,

  async checkStatus() {
    try {
      const res = await fetch(`${this.BASE_URL}/status`, { method: "GET" });
      if (res.ok) {
        const data = await res.json();
        this.isOnline = true;
        this.updateBadge(true, `Java Backend: Online (${data.database})`);
        return true;
      }
    } catch (e) {
      // Backend not running on 8080
    }
    this.isOnline = false;
    this.updateBadge(false, "Offline (Local Storage Mode)");
    return false;
  },

  updateBadge(online, text) {
    const pill = document.getElementById("backend-status-pill");
    const label = document.getElementById("backend-status-text");
    if (pill && label) {
      label.innerText = text;
      pill.className = "backend-status-pill " + (online ? "status-online" : "status-offline");
    }
  },

  async login(email, password) {
    const res = await fetch(`${this.BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Login failed");
    }
    return data.user;
  },

  async register(data) {
    const res = await fetch(`${this.BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Registration failed");
    }
    return result;
  },

  async getHospitals(query = "") {
    let url = `${this.BASE_URL}/hospitals`;
    if (query && query.trim()) {
      url += `?q=${encodeURIComponent(query.trim())}`;
    }
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch hospitals");
    return await res.json();
  },

  async getDoctors(hospitalId = null, department = "") {
    const params = new URLSearchParams();
    if (hospitalId) params.set("hospitalId", hospitalId);
    if (department) params.set("department", department);
    const qs = params.toString();
    const res = await fetch(`${this.BASE_URL}/doctors${qs ? "?" + qs : ""}`);
    if (!res.ok) throw new Error("Failed to fetch doctors");
    return await res.json();
  },

  async getPatients() {
    const res = await fetch(`${this.BASE_URL}/patients`);
    if (!res.ok) throw new Error("Failed to fetch patients");
    return await res.json();
  },

  async getAdminDoctors() {
    const res = await fetch(`${this.BASE_URL}/admin/doctors`);
    if (!res.ok) throw new Error("Failed to fetch doctors list for admin");
    return await res.json();
  },

  async updateDoctorStatus(doctorId, action) {
    const res = await fetch(`${this.BASE_URL}/admin/doctors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doctorId, action })
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Failed to update doctor status");
    return result;
  },

  async generatePin(patientId) {
    const res = await fetch(`${this.BASE_URL}/consent/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientId })
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Failed to generate PIN");
    return result;
  },

  async getActivePin(patientId) {
    const res = await fetch(`${this.BASE_URL}/consent/active?patientId=${patientId}`);
    if (!res.ok) throw new Error("Failed to fetch active PIN");
    return await res.json();
  },

  async doctorVerifyPin(doctorId, patientCardId, pin) {
    const res = await fetch(`${this.BASE_URL}/doctor/verify-pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doctorId, patientCardId, pin })
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "PIN verification failed");
    return result;
  },

  async getRecords(patientId) {
    const res = await fetch(`${this.BASE_URL}/records?patientId=${patientId}`);
    if (!res.ok) throw new Error("Failed to fetch records");
    return await res.json();
  },

  async addRecord(recordData) {
    const res = await fetch(`${this.BASE_URL}/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(recordData)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Failed to save record");
    return result;
  },

  async getAppointments(patientId, doctorId) {
    let url = `${this.BASE_URL}/appointments`;
    if (patientId) url += `?patientId=${patientId}`;
    else if (doctorId) url += `?doctorId=${doctorId}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch appointments");
    return await res.json();
  },

  async bookAppointment(appointmentData) {
    const res = await fetch(`${this.BASE_URL}/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(appointmentData)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Failed to book appointment");
    return result;
  },

  async updateAppointmentStatus(appointmentId, status) {
    const res = await fetch(`${this.BASE_URL}/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId, status })
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Failed to update appointment status");
    return result;
  },

  async getAuditLogs(patientId) {
    let url = `${this.BASE_URL}/audit`;
    if (patientId) url += `?patientId=${patientId}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch audit logs");
    return await res.json();
  }
};
