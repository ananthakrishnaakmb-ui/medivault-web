/* ==========================================================================
   MediVault Web - Application Logic, Hash Router & State Engine
   Connected to Java REST Backend with MySQL (medivault_web)
   ========================================================================== */

// Crisp Lucide-style SVG Icons (consistent across all OS & mobile browsers)
const Icons = {
  svg(path, cls = "icon") {
    return `<svg class="${cls}" viewBox="0 0 24 24">${path}</svg>`;
  },
  hospital: () => Icons.svg('<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-4h6v4"/><path d="M12 7v4"/><path d="M10 9h4"/>'),
  pin: () => Icons.svg('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', "icon icon-sm"),
  calendar: () => Icons.svg('<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>', "icon icon-sm"),
  shield: () => Icons.svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', "icon icon-sm"),
  lock: () => Icons.svg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', "icon icon-sm"),
  fileText: () => Icons.svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', "icon icon-sm"),
  stethoscope: () => Icons.svg('<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>'),
  heart: () => Icons.svg('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'),
  users: () => Icons.svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  activity: () => Icons.svg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
  droplet: () => Icons.svg('<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>'),
  eye: () => Icons.svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: () => Icons.svg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'),
  check: () => Icons.svg('<polyline points="20 6 9 17 4 12"/>', "icon icon-sm"),
  x: () => Icons.svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', "icon icon-sm")
};

// 2 Partner Hospitals & 5 Standard Clinical Departments
const INITIAL_HOSPITALS = [
  {
    hospitalId: 1,
    name: "Meditrina Hospital",
    location: "Kollam, Kerala",
    description: "Multi-Specialty Tertiary Care - 5 Specialty Departments"
  },
  {
    hospitalId: 2,
    name: "N S Hospital",
    location: "Kollam, Kerala",
    description: "Super-Specialty Institute - 24/7 Emergency & Outpatient Care"
  }
];

const CLINICAL_DEPARTMENTS = [
  { name: "Physician",  icon: Icons.stethoscope(), subtitle: "General Medicine" },
  { name: "Cardiac",    icon: Icons.heart(),       subtitle: "Heart & Vascular Care" },
  { name: "Gynecology", icon: Icons.users(),       subtitle: "Women's Health" },
  { name: "Ortho",      icon: Icons.activity(),    subtitle: "Bone & Joint Care" },
  { name: "Nephrology", icon: Icons.droplet(),     subtitle: "Kidney & Renal Care" }
];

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
    hospitalName: "Meditrina Hospital",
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
    hospitalName: "N S Hospital",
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
  // Hospital 1: Meditrina Hospital — 5 doctors per department
  { id: 110, name: "Dr. Suresh Babu",          email: "suresh.physician@medivault.com", password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Physician",  specialization: "Internal Medicine Specialist",     licenseNo: "DOC-2111" },
  { id: 111, name: "Dr. Lakshmi Menon",        email: "lakshmi.physician@medivault.com",password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Physician",  specialization: "Family Medicine Consultant",       licenseNo: "DOC-2112" },
  { id: 112, name: "Dr. Manoj Varghese",       email: "manoj.physician@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Physician",  specialization: "Diabetology & General Medicine",   licenseNo: "DOC-2113" },
  { id: 113, name: "Dr. Rekha Pillai",         email: "rekha.physician@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Physician",  specialization: "Senior General Physician",         licenseNo: "DOC-2114" },
  { id: 101, name: "Dr. Arjun Menon",          email: "arjun.cardiac@medivault.com",    password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Cardiac",    specialization: "Senior Cardiologist",              licenseNo: "DOC-2102" },
  { id: 114, name: "Dr. Harishankar K",        email: "hari.cardiac@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Cardiac",    specialization: "Interventional Cardiologist",      licenseNo: "DOC-2211" },
  { id: 115, name: "Dr. Nandini Varma",        email: "nandini.cardiac@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Cardiac",    specialization: "Clinical Cardiologist",            licenseNo: "DOC-2212" },
  { id: 116, name: "Dr. Rajeshwari Nair",      email: "rajeshwari.cardiac@medivault.com",password:"pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Cardiac",    specialization: "Pediatric Cardiologist",           licenseNo: "DOC-2213" },
  { id: 117, name: "Dr. Vivek Nambiar",        email: "vivek.cardiac@medivault.com",    password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Cardiac",    specialization: "Electrophysiologist",              licenseNo: "DOC-2214" },
  { id: 102, name: "Dr. Meera Iyer",           email: "meera.gyn@medivault.com",        password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Gynecology", specialization: "Obstetrician & Gynecologist",      licenseNo: "DOC-2103" },
  { id: 118, name: "Dr. Divya S",              email: "divya.gyn@medivault.com",        password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Gynecology", specialization: "Maternal Fetal Specialist",        licenseNo: "DOC-2311" },
  { id: 119, name: "Dr. Sandhya Mohan",        email: "sandhya.gyn@medivault.com",      password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Gynecology", specialization: "Laparoscopic Gynecologist",        licenseNo: "DOC-2312" },
  { id: 120, name: "Dr. Geetha Warrier",       email: "geetha.gyn@medivault.com",       password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Gynecology", specialization: "Senior Obstetrician",              licenseNo: "DOC-2313" },
  { id: 121, name: "Dr. Remya George",         email: "remya.gyn@medivault.com",        password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Gynecology", specialization: "Fertility & Gynecology Consultant",licenseNo: "DOC-2314" },
  { id: 103, name: "Dr. Vikram Rao",           email: "vikram.ortho@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Ortho",      specialization: "Orthopedic Surgeon",               licenseNo: "DOC-2104" },
  { id: 122, name: "Dr. Kiran Chandran",       email: "kiran.ortho@medivault.com",      password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Ortho",      specialization: "Joint Replacement Surgeon",        licenseNo: "DOC-2411" },
  { id: 123, name: "Dr. Nikhil Thomas",        email: "nikhil.ortho@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Ortho",      specialization: "Sports Medicine & Arthroscopy",    licenseNo: "DOC-2412" },
  { id: 124, name: "Dr. Pradeep Kumar",        email: "pradeep.ortho@medivault.com",    password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Ortho",      specialization: "Spine & Trauma Surgeon",           licenseNo: "DOC-2413" },
  { id: 125, name: "Dr. Anoop Mathew",         email: "anoop.ortho@medivault.com",      password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Ortho",      specialization: "Pediatric Orthopedist",            licenseNo: "DOC-2414" },
  { id: 104, name: "Dr. Kavitha Das",          email: "kavitha.nephro@medivault.com",   password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Nephrology", specialization: "Consultant Nephrologist",          licenseNo: "DOC-2105" },
  { id: 126, name: "Dr. Biju Panicker",        email: "biju.nephro@medivault.com",      password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Nephrology", specialization: "Dialysis & Transplant Specialist", licenseNo: "DOC-2511" },
  { id: 127, name: "Dr. Sreeja Radhakrishnan", email: "sreeja.nephro@medivault.com",    password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Nephrology", specialization: "Clinical Nephrologist",            licenseNo: "DOC-2512" },
  { id: 128, name: "Dr. Vinod Sankar",         email: "vinod.nephro@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Nephrology", specialization: "Renal Hypertension Specialist",    licenseNo: "DOC-2513" },
  { id: 129, name: "Dr. Ashwathy Raj",         email: "ashwathy.nephro@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 1, hospitalName: "Meditrina Hospital", department: "Nephrology", specialization: "Pediatric Nephrologist",           licenseNo: "DOC-2514" },
  // Hospital 2: N S Hospital — 5 doctors per department
  { id: 105, name: "Dr. Rohan Kurian",         email: "rohan.physician@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Physician",  specialization: "Internal Medicine",                licenseNo: "DOC-3101" },
  { id: 130, name: "Dr. Mathew Joseph",        email: "mathew.physician@medivault.com", password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Physician",  specialization: "Senior General Physician",         licenseNo: "DOC-3111" },
  { id: 131, name: "Dr. Bindu Gopalan",        email: "bindu.physician@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Physician",  specialization: "Consultant Physician",             licenseNo: "DOC-3112" },
  { id: 132, name: "Dr. Fazil Rahman",         email: "fazil.physician@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Physician",  specialization: "Geriatric & General Medicine",     licenseNo: "DOC-3113" },
  { id: 133, name: "Dr. Maya Krishnan",        email: "maya.physician@medivault.com",   password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Physician",  specialization: "Infectious Disease & Medicine",    licenseNo: "DOC-3114" },
  { id: 106, name: "Dr. Priya Varma",          email: "priya.cardiac@medivault.com",    password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Cardiac",    specialization: "Chief Cardiologist",               licenseNo: "DOC-3102" },
  { id: 134, name: "Dr. Sanjay Menon",         email: "sanjay.cardiac@medivault.com",   password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Cardiac",    specialization: "Interventional Cardiologist",      licenseNo: "DOC-3211" },
  { id: 135, name: "Dr. Jacob Cherian",        email: "jacob.cardiac@medivault.com",    password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Cardiac",    specialization: "Heart Failure Specialist",         licenseNo: "DOC-3212" },
  { id: 136, name: "Dr. Sneha Rajan",          email: "sneha.cardiac@medivault.com",    password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Cardiac",    specialization: "Non-Invasive Cardiologist",        licenseNo: "DOC-3213" },
  { id: 137, name: "Dr. Aditya Unni",          email: "aditya.cardiac@medivault.com",   password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Cardiac",    specialization: "Cardiovascular Specialist",        licenseNo: "DOC-3214" },
  { id: 107, name: "Dr. Anitha Krishnan",      email: "anitha.gyn@medivault.com",       password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Gynecology", specialization: "Senior Gynecologist",              licenseNo: "DOC-3103" },
  { id: 138, name: "Dr. Shalini Namboodiri",   email: "shalini.gyn@medivault.com",      password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Gynecology", specialization: "Obstetrician & Gynecologist",      licenseNo: "DOC-3311" },
  { id: 139, name: "Dr. Nisha Sebastian",      email: "nisha.gyn@medivault.com",        password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Gynecology", specialization: "High-Risk Pregnancy Specialist",   licenseNo: "DOC-3312" },
  { id: 140, name: "Dr. Reshma Salim",         email: "reshma.gyn@medivault.com",       password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Gynecology", specialization: "Gynecologic Oncologist",           licenseNo: "DOC-3313" },
  { id: 141, name: "Dr. Aparna Devi",          email: "aparna.gyn@medivault.com",       password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Gynecology", specialization: "Reproductive Medicine Specialist", licenseNo: "DOC-3314" },
  { id: 108, name: "Dr. Siddharth Pillai",     email: "siddharth.ortho@medivault.com",  password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Ortho",      specialization: "Joint & Spine Specialist",         licenseNo: "DOC-3104" },
  { id: 142, name: "Dr. Gokul Krishnan",       email: "gokul.ortho@medivault.com",      password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Ortho",      specialization: "Senior Orthopedic Surgeon",        licenseNo: "DOC-3411" },
  { id: 143, name: "Dr. Tijo Abraham",         email: "tijo.ortho@medivault.com",       password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Ortho",      specialization: "Trauma & Fracture Specialist",     licenseNo: "DOC-3412" },
  { id: 144, name: "Dr. Vishnu Prasad",        email: "vishnu.ortho@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Ortho",      specialization: "Sports & Knee Surgeon",            licenseNo: "DOC-3413" },
  { id: 145, name: "Dr. Aparna Suresh",        email: "aparna.ortho@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Ortho",      specialization: "Spine & Rehab Specialist",         licenseNo: "DOC-3414" },
  { id: 109, name: "Dr. Deepa Menon",          email: "deepa.nephro@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Nephrology", specialization: "Renal Care Specialist",            licenseNo: "DOC-3105" },
  { id: 146, name: "Dr. Krishnanunni R",       email: "krishnanunni.nephro@medivault.com",password:"pass123",role:"DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Nephrology", specialization: "Senior Nephrologist",              licenseNo: "DOC-3511" },
  { id: 147, name: "Dr. Fathima Beevi",        email: "fathima.nephro@medivault.com",   password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Nephrology", specialization: "Renal Transplant Physician",       licenseNo: "DOC-3512" },
  { id: 148, name: "Dr. Rahul Dev",            email: "rahul.nephro@medivault.com",     password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Nephrology", specialization: "Dialysis Unit Head",               licenseNo: "DOC-3513" },
  { id: 149, name: "Dr. Swapna Paul",          email: "swapna.nephro@medivault.com",    password: "pass123", role: "DOCTOR", status: "APPROVED", hospitalId: 2, hospitalName: "N S Hospital",       department: "Nephrology", specialization: "Consultant Nephrologist",          licenseNo: "DOC-3514" }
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
    instructions: "Take after breakfast and lunch",
    medicines: [
      { name: "Multivitamin Complex", dosage: "1 Tablet", frequency: "Daily after breakfast", duration: "30 days" },
      { name: "Vitamin C 500mg", dosage: "1 Tablet", frequency: "Once daily", duration: "15 days" }
    ]
  }
];

const INITIAL_APPOINTMENTS = [
  {
    id: 1,
    patientId: 1,
    patientName: "Aisha Menon",
    patientCardId: "PA123456",
    doctorId: 2,
    doctorName: "Dr. Nair",
    hospitalName: "Meditrina Hospital",
    department: "Physician",
    date: "2026-12-28",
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

const formatDoctorName = name => {
  const n = (name || "").trim();
  if (!n) return "Doctor";
  return n.toLowerCase().startsWith("dr.") ? n : `Dr. ${n}`;
};

const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// ==========================================================================
// Hash URL Router (Fixes Browser Refresh & Back/Forward Buttons)
// ==========================================================================
const Router = {
  ROUTES: {
    "#/login": { view: "login-view" },
    "#/register": { view: "register-view" },
    "#/patient/home": { view: "patient-view", role: "PATIENT", tab: "patient-tab-home" },
    "#/patient/records": { view: "patient-view", role: "PATIENT", tab: "patient-tab-records" },
    "#/patient/appointments": { view: "patient-view", role: "PATIENT", tab: "patient-tab-appointments" },
    "#/patient/sharing": { view: "patient-view", role: "PATIENT", tab: "patient-tab-sharing" },
    "#/patient/profile": { view: "patient-view", role: "PATIENT", tab: "patient-tab-profile" },
    "#/doctor/home": { view: "doctor-view", role: "DOCTOR", tab: "doctor-tab-home" },
    "#/doctor/appointments": { view: "doctor-view", role: "DOCTOR", tab: "doctor-tab-appointments" },
    "#/doctor/patients": { view: "doctor-view", role: "DOCTOR", tab: "doctor-tab-catalog" },
    "#/doctor/profile": { view: "doctor-view", role: "DOCTOR", tab: "doctor-tab-profile" },
    "#/admin/home": { view: "admin-view", role: "ADMIN", tab: "admin-tab-home" },
    "#/admin/doctors": { view: "admin-view", role: "ADMIN", tab: "admin-tab-doctors" },
    "#/admin/patients": { view: "admin-view", role: "ADMIN", tab: "admin-tab-patients" }
  },

  defaultRouteForRole(role) {
    if (role === "PATIENT") return "#/patient/home";
    if (role === "DOCTOR") return "#/doctor/home";
    if (role === "ADMIN") return "#/admin/home";
    return "#/login";
  },

  go(hash, replace = false) {
    if (!hash) hash = "#/login";
    if (window.location.hash !== hash) {
      if (replace) {
        history.replaceState(null, "", hash);
        this.applyCurrentRoute();
      } else {
        window.location.hash = hash;
      }
    } else {
      this.applyCurrentRoute();
    }
  },

  applyCurrentRoute() {
    let hash = window.location.hash || "";
    const user = State.currentUser;

    // Guard authenticated vs unauthenticated routes
    if (!user) {
      const target = (hash === "#/register") ? "#/register" : "#/login";
      if (hash !== target) {
        history.replaceState(null, "", target);
      }
      State.showView(target === "#/register" ? "register-view" : "login-view");
      return;
    }

    const route = this.ROUTES[hash];
    if (!route || (route.role && route.role !== user.role) || !route.role) {
      const fallback = this.defaultRouteForRole(user.role);
      history.replaceState(null, "", fallback);
      hash = fallback;
    }

    const activeRoute = this.ROUTES[hash];
    State.showView(activeRoute.view);
    if (activeRoute.tab) {
      State.activateTab(activeRoute.view, activeRoute.tab);
    }
  }
};

// ==========================================================================
// State Manager
// ==========================================================================
const State = {
  currentUser: null,
  activeTimer: null,
  homeTimer: null,
  selectedPatientForDoctor: null,
  cachedDecryptedRecords: null,

  async init() {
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
      } else if (initU.role === "DOCTOR") {
        existing.hospitalId = existing.hospitalId || initU.hospitalId;
        const hMatch = INITIAL_HOSPITALS.find(h => h.hospitalId === parseInt(existing.hospitalId));
        existing.hospitalName = hMatch ? hMatch.name : initU.hospitalName;
        existing.department = existing.department || initU.department;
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

    if (typeof API !== "undefined") {
      await API.checkStatus();
      setInterval(() => API.checkStatus(), 12000);
    }

    const savedUser = sessionStorage.getItem("mv_current_user");
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
      await this.renderCurrentPortal();
    }

    Router.applyCurrentRoute();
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

  activateTab(viewId, tabId) {
    const viewEl = document.getElementById(viewId);
    if (!viewEl) return;
    viewEl.querySelectorAll(".tab-btn").forEach(b => {
      b.classList.toggle("active", b.getAttribute("data-target") === tabId);
    });
    viewEl.querySelectorAll(".tab-pane").forEach(p => {
      p.classList.toggle("hidden", p.id !== tabId);
    });
  },

  async renderCurrentPortal() {
    if (!this.currentUser) return;
    switch (this.currentUser.role) {
      case "PATIENT":
        await PatientPortal.render();
        break;
      case "DOCTOR":
        await DoctorPortal.render();
        break;
      case "ADMIN":
        await AdminPortal.render();
        break;
    }
  },

  async enterDashboard() {
    await this.renderCurrentPortal();
    Router.go(Router.defaultRouteForRole(this.currentUser?.role));
  },

  logout() {
    if (this.activeTimer) {
      clearInterval(this.activeTimer);
      this.activeTimer = null;
    }
    if (this.homeTimer) {
      clearInterval(this.homeTimer);
      this.homeTimer = null;
    }
    this.currentUser = null;
    sessionStorage.removeItem("mv_current_user");
    Router.go("#/login");
    UI.showToast("Logged out successfully.", "info");
  }
};

// ==========================================================================
// UI Notification, Field Validation & In-Page Confirm Dialog Helper
// ==========================================================================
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

  setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errEl = document.getElementById(errorId);
    if (input) input.classList.toggle("is-invalid", Boolean(message));
    if (errEl) errEl.textContent = message || "";
  },

  clearFieldErrors(pairs) {
    pairs.forEach(([inputId, errId]) => this.setFieldError(inputId, errId, ""));
  },

  showInlineAlert(containerId, message, variant = "error") {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (!message) {
      el.classList.add("hidden");
      el.textContent = "";
      return;
    }
    el.className = `inline-alert ${variant === "warning" ? "inline-alert-warning" : variant === "success" ? "inline-alert-success" : ""}`;
    el.textContent = message;
  },

  confirm({ title = "Please Confirm", message = "Are you sure?", confirmText = "Confirm", danger = true }) {
    return new Promise(resolve => {
      const modal = document.getElementById("confirm-modal");
      const titleEl = document.getElementById("confirm-modal-title");
      const msgEl = document.getElementById("confirm-modal-message");
      const okBtn = document.getElementById("confirm-modal-ok");
      const cancelBtn = document.getElementById("confirm-modal-cancel");

      titleEl.textContent = title;
      msgEl.textContent = message;
      okBtn.textContent = confirmText;
      okBtn.className = `btn btn-sm ${danger ? "btn-danger" : "btn-primary"}`;
      modal.classList.remove("hidden");

      const cleanup = result => {
        modal.classList.add("hidden");
        okBtn.removeEventListener("click", onOk);
        cancelBtn.removeEventListener("click", onCancel);
        resolve(result);
      };
      const onOk = () => cleanup(true);
      const onCancel = () => cleanup(false);

      okBtn.addEventListener("click", onOk);
      cancelBtn.addEventListener("click", onCancel);
    });
  },

  showDoctorApprovalNotice(name, email) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const alertBox = document.createElement("div");
    alertBox.className = "toast toast-warning";
    alertBox.style.maxWidth = "440px";
    alertBox.style.padding = "16px";
    alertBox.style.borderLeft = "5px solid #f59e0b";
    alertBox.style.background = "#fffbeb";
    alertBox.style.color = "#1e293b";
    alertBox.innerHTML = `
      <div style="font-weight: 700; margin-bottom: 6px; font-size: 0.95rem;">Doctor Account Pending Approval</div>
      <div style="font-size: 0.84rem; line-height: 1.45; margin-bottom: 12px; color: #334155;">
        <b>${formatDoctorName(name)}</b> (${email}) has registered. Doctor accounts require Administrator verification before accessing patient charts.
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button id="btn-quick-approve-doc" class="btn btn-sm btn-success" style="font-size: 0.78rem; padding: 6px 12px;">
          Approve &amp; Log In Now
        </button>
        <button id="btn-sign-admin" class="btn btn-sm btn-outline" style="font-size: 0.78rem; padding: 6px 12px;">
          Sign In as Admin Demo
        </button>
      </div>
    `;
    container.appendChild(alertBox);

    alertBox.querySelector("#btn-quick-approve-doc")?.addEventListener("click", async () => {
      const users = State.getUsers();
      const doc = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (doc) doc.status = "APPROVED";
      State.setUsers(users);

      if (typeof API !== "undefined" && API.isOnline && doc && doc.id) {
        try {
          await API.updateDoctorStatus(doc.id, "APPROVE");
        } catch (e) {}
      }

      alertBox.remove();
      UI.showToast(`${formatDoctorName(name)} approved! Logging in...`, "success");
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
    UI.showInlineAlert("login-inline-alert", "");

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const user = await API.login(cleanEmail, cleanPass);
        State.currentUser = user;
        sessionStorage.setItem("mv_current_user", JSON.stringify(user));

        const users = State.getUsers();
        const existingIdx = users.findIndex(u => u.email.toLowerCase() === cleanEmail.toLowerCase());
        const localUser = { ...user, password: cleanPass };
        if (existingIdx >= 0) users[existingIdx] = { ...users[existingIdx], ...localUser };
        else users.push(localUser);
        State.setUsers(users);

        UI.showToast(`Welcome back, ${user.name}!`, "success");
        await State.enterDashboard();
        return;
      } catch (err) {
        if (err.message && err.message.toLowerCase().includes("pending")) {
          UI.showInlineAlert("login-inline-alert", err.message, "warning");
          UI.showDoctorApprovalNotice(cleanEmail, cleanEmail);
          return;
        }

        const localUsers = State.getUsers();
        const localUser = localUsers.find(u => u.email.toLowerCase() === cleanEmail.toLowerCase() && u.password === cleanPass);
        if (localUser) {
          if (localUser.status === "PENDING") {
            UI.showInlineAlert("login-inline-alert", "Your Doctor registration is pending administrator approval.", "warning");
            UI.showDoctorApprovalNotice(localUser.name, localUser.email);
            return;
          }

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
              hospitalId: localUser.hospitalId,
              department: localUser.department,
              specialization: localUser.specialization,
              licenseNo: localUser.licenseNo
            });
            const freshUser = await API.login(cleanEmail, cleanPass);
            State.currentUser = freshUser;
            sessionStorage.setItem("mv_current_user", JSON.stringify(freshUser));
            UI.showToast(`Welcome back, ${freshUser.name}!`, "success");
            await State.enterDashboard();
            return;
          } catch (syncErr) {
            State.currentUser = localUser;
            sessionStorage.setItem("mv_current_user", JSON.stringify(localUser));
            UI.showToast(`Welcome back, ${localUser.name}!`, "success");
            await State.enterDashboard();
            return;
          }
        }

        UI.showInlineAlert("login-inline-alert", err.message || "Invalid email or password.");
        return;
      }
    }

    // LocalStorage Fallback Mode
    const users = State.getUsers();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail.toLowerCase() && u.password === cleanPass);

    if (!user) {
      UI.showInlineAlert("login-inline-alert", "Invalid email or password. Please verify your credentials.");
      return;
    }

    if (user.status === "PENDING") {
      UI.showInlineAlert("login-inline-alert", "Your Doctor registration is pending administrator approval.", "warning");
      UI.showDoctorApprovalNotice(user.name, user.email);
      return;
    }

    State.currentUser = user;
    sessionStorage.setItem("mv_current_user", JSON.stringify(user));
    UI.showToast(`Welcome back, ${user.name}! (Local Mode)`, "success");
    await State.enterDashboard();
  },

  async registerPatient(data) {
    const cleanCardId = (data.patientCardId || "").trim().toUpperCase();
    const cleanEmail = (data.email || "").trim();
    UI.showInlineAlert("register-inline-alert", "");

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
        UI.showInlineAlert("register-inline-alert", err.message || "Registration failed.");
        return false;
      }
    }

    const users = State.getUsers();
    const existingIdx = users.findIndex(u => u.email.toLowerCase() === cleanEmail.toLowerCase());
    if (existingIdx >= 0) {
      if (!API.isOnline) {
        UI.setFieldError("reg-email", "err-reg-email", "An account with this email already exists.");
        return false;
      }
      users[existingIdx] = newPatient;
    } else {
      users.push(newPatient);
    }
    State.setUsers(users);

    const emailInput = document.getElementById("login-email");
    const passInput = document.getElementById("login-password");
    if (emailInput) emailInput.value = cleanEmail;
    if (passInput) passInput.value = data.password;

    UI.showToast(`Welcome to MediVault, ${data.name}!`, "success");
    await this.login(cleanEmail, data.password);
    return true;
  },

  async registerDoctor(data) {
    const cleanEmail = (data.email || "").trim();
    const hospId = parseInt(data.hospitalId || "1");
    const hospObj = INITIAL_HOSPITALS.find(h => h.hospitalId === hospId) || INITIAL_HOSPITALS[0];
    const dept = (data.department || "Physician").trim();
    UI.showInlineAlert("register-inline-alert", "");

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
        UI.showInlineAlert("register-inline-alert", err.message || "Registration failed.");
        return false;
      }
    }

    const users = State.getUsers();
    const existingIdx = users.findIndex(u => u.email.toLowerCase() === cleanEmail.toLowerCase());
    if (existingIdx >= 0) {
      if (!API.isOnline) {
        UI.setFieldError("reg-email", "err-reg-email", "An account with this email already exists.");
        return false;
      }
      users[existingIdx] = newDoctor;
    } else {
      users.push(newDoctor);
    }
    State.setUsers(users);

    const emailInput = document.getElementById("login-email");
    const passInput = document.getElementById("login-password");
    if (emailInput) emailInput.value = cleanEmail;
    if (passInput) passInput.value = data.password;

    Router.go("#/login");
    UI.showDoctorApprovalNotice(newDoctor.name, newDoctor.email);
    return true;
  }
};

// ==========================================================================
// Patient Portal
// ==========================================================================
const PatientPortal = {
  hospitalsList: [],
  hospitalDoctors: [],
  selectedHospital: null,
  selectedDepartment: null,
  cachedRecords: [],
  cachedAppointments: [],
  cachedActivePin: null,

  async render() {
    const p = State.currentUser;
    if (!p) return;

    document.getElementById("patient-name-display").textContent = p.name;
    document.getElementById("patient-summary-display").textContent =
      `ID: ${p.patientCardId} | Blood: ${p.bloodGroup}`;
    const firstNameEl = document.getElementById("home-patient-first-name");
    if (firstNameEl) firstNameEl.textContent = p.name.split(" ")[0];

    document.getElementById("prof-id").textContent = p.patientCardId;
    document.getElementById("prof-dob").textContent = p.dob || "Not set";
    document.getElementById("prof-blood").textContent = p.bloodGroup || "Not set";
    document.getElementById("prof-allergies").textContent = p.allergies || "None recorded";
    document.getElementById("prof-email").textContent = p.email;

    const dateInput = document.getElementById("booking-date");
    if (dateInput) dateInput.min = getTodayISO();

    await Promise.all([
      this.loadHospitals(""),
      this.checkActivePin(),
      this.renderAppointments(),
      this.renderRecords(),
      this.renderAuditLedger()
    ]);

    this.renderHome();
  },

  renderHome() {
    const grid = document.getElementById("patient-home-grid");
    if (!grid) return;

    const today = getTodayISO();
    const upcoming = (this.cachedAppointments || [])
      .filter(a => (a.date || a.appointmentDate || "") >= today && a.status !== "DECLINED")
      .sort((a, b) => (a.date || a.appointmentDate).localeCompare(b.date || b.appointmentDate));
    const nextAppt = upcoming[0] || this.cachedAppointments[0] || null;

    const latestRec = (this.cachedRecords && this.cachedRecords.length > 0) ? this.cachedRecords[0] : null;
    const pinInfo = this.cachedActivePin;
    const hasPin = pinInfo && pinInfo.expiresAt > Date.now();

    let remainingText = "Inactive";
    if (hasPin) {
      const totalSec = Math.max(0, Math.floor((pinInfo.expiresAt - Date.now()) / 1000));
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      remainingText = `Expires in ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    grid.innerHTML = `
      <div class="summary-tile">
        <div class="summary-tile-head">
          <span>Next Appointment</span>
          ${Icons.calendar()}
        </div>
        ${nextAppt ? `
          <div class="summary-tile-main">${formatDoctorName(nextAppt.doctorName)}</div>
          <div class="summary-tile-sub">
            ${nextAppt.hospitalName ? `${nextAppt.hospitalName} (${nextAppt.department || "Physician"})<br>` : ""}
            ${nextAppt.date || nextAppt.appointmentDate} at ${nextAppt.timeSlot}
            <span class="badge badge-${nextAppt.status === "APPROVED" ? "success" : nextAppt.status === "DECLINED" ? "danger" : "warning"}" style="margin-left: 4px;">${nextAppt.status}</span>
          </div>
        ` : `
          <div class="summary-tile-main">No appointments yet</div>
          <div class="summary-tile-sub">Search our 2 partner hospitals and 5 departments to schedule a consultation.</div>
        `}
        <div>
          <button class="btn btn-sm btn-outline" onclick="Router.go('#/patient/appointments')">Manage Appointments</button>
        </div>
      </div>

      <div class="summary-tile">
        <div class="summary-tile-head">
          <span>Share Code Status</span>
          ${Icons.shield()}
        </div>
        ${hasPin ? `
          <div class="summary-tile-main text-success" style="font-family: monospace; font-size: 1.5rem; letter-spacing: 3px;">${pinInfo.pin}</div>
          <div class="summary-tile-sub" id="home-pin-countdown">${remainingText}</div>
          <div>
            <button class="btn btn-sm btn-outline" onclick="Router.go('#/patient/sharing')">View Sharing &amp; Security</button>
          </div>
        ` : `
          <div class="summary-tile-main">Records Locked</div>
          <div class="summary-tile-sub">No active share code. Generate a 15-minute code when visiting your doctor.</div>
          <div>
            <button class="btn btn-sm btn-success" onclick="PatientPortal.quickGeneratePinFromHome()">Generate 15-Min Code</button>
          </div>
        `}
      </div>

      <div class="summary-tile">
        <div class="summary-tile-head">
          <span>Latest Visit &amp; Diagnosis</span>
          ${Icons.fileText()}
        </div>
        ${latestRec ? `
          <div class="summary-tile-main">${latestRec.diagnosis}</div>
          <div class="summary-tile-sub">
            ${latestRec.visitDate} by ${formatDoctorName(latestRec.doctorName)}<br>
            ${(latestRec.medicines && latestRec.medicines.length) ? `${latestRec.medicines.length} prescribed medicine(s)` : "No medicines listed"}
          </div>
        ` : `
          <div class="summary-tile-main">No visit records yet</div>
          <div class="summary-tile-sub">Diagnoses and prescriptions added by doctors will appear here.</div>
        `}
        <div>
          <button class="btn btn-sm btn-primary" onclick="Router.go('#/patient/records')">Open My Records</button>
        </div>
      </div>
    `;
  },

  async quickGeneratePinFromHome() {
    await this.generateConsentPin();
    Router.go("#/patient/sharing");
  },

  async renderRecords() {
    const container = document.getElementById("patient-records-list");
    if (!container) return;
    const p = State.currentUser;

    let records = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        records = await API.getRecords(p.id);
      } catch (e) {
        records = State.getRecords().filter(r => r.patientId === p.id);
      }
    } else {
      records = State.getRecords().filter(r => r.patientId === p.id);
    }

    this.cachedRecords = records || [];

    if (this.cachedRecords.length === 0) {
      container.innerHTML = `
        <div class="section-card text-center" style="padding: 32px;">
          <p class="text-muted" style="margin-bottom: 10px;">You do not have any recorded diagnoses or prescriptions yet.</p>
          <button class="btn btn-sm btn-primary" onclick="Router.go('#/patient/appointments')">Book a Consultation</button>
        </div>
      `;
      return;
    }

    container.innerHTML = this.cachedRecords.map(r => `
      <div class="record-card-patient">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap; margin-bottom: 8px;">
          <div>
            <div style="font-size: 1.08rem; font-weight: 700; color: var(--dark);">${r.diagnosis}</div>
            <div class="text-muted" style="font-size: 0.84rem;">Attending Physician: <strong>${formatDoctorName(r.doctorName)}</strong></div>
          </div>
          <span class="badge badge-primary">${r.visitDate}</span>
        </div>
        <p style="font-size: 0.9rem; color: var(--text-main); margin-bottom: 8px;">${r.notes || "No clinical notes recorded."}</p>
        ${r.instructions ? `<div style="font-size: 0.83rem; color: var(--primary-dark); margin-bottom: 6px;"><strong>Instructions:</strong> ${r.instructions}</div>` : ""}
        ${r.medicines && r.medicines.length ? `
          <div class="record-meds-box">
            <div style="font-size: 0.76rem; font-weight: 700; text-transform: uppercase; color: var(--primary); margin-bottom: 6px;">
              Prescribed Medicines (${r.medicines.length})
            </div>
            <ul style="padding-left: 18px; font-size: 0.86rem; color: var(--dark);">
              ${r.medicines.map(m => `
                <li style="margin-bottom: 4px;">
                  <strong>${m.name}</strong> — ${m.dosage || ""}${m.frequency ? `, ${m.frequency}` : ""}${m.duration ? ` (${m.duration})` : ""}
                </li>
              `).join("")}
            </ul>
          </div>
        ` : ""}
      </div>
    `).join("");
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
      container.innerHTML = `<p class="text-muted" style="grid-column: 1 / -1; padding: 12px 0;">No matching hospital found. Try "Meditrina", "N S Hospital", or "Kollam".</p>`;
      return;
    }

    container.innerHTML = hospitals.map(h => {
      const isSelected = this.selectedHospital && this.selectedHospital.hospitalId === h.hospitalId;
      return `
        <div class="hospital-card ${isSelected ? "selected" : ""}" onclick="PatientPortal.selectHospital(${h.hospitalId})">
          <div class="hospital-card-title" style="display:flex; align-items:center; gap:8px;">
            ${Icons.hospital()} <span>${h.name}</span>
          </div>
          <div class="hospital-card-loc" style="display:flex; align-items:center; gap:6px;">
            ${Icons.pin()} <span>${h.location}</span>
          </div>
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

    const searchVal = document.getElementById("hospital-search-input")?.value || "";
    await this.loadHospitals(searchVal);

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
          <div class="department-icon" style="display:flex; justify-content:center; color: var(--primary);">${dept.icon}</div>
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

    const dateInput = document.getElementById("booking-date");
    if (dateInput) dateInput.min = getTodayISO();

    UI.clearFieldErrors([["booking-doctor-select", "err-booking-doctor"], ["booking-date", "err-booking-date"], ["booking-reason", "err-booking-reason"]]);
    form.classList.remove("hidden");
  },

  async generateConsentPin() {
    const p = State.currentUser;

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const res = await API.generatePin(p.id);
        UI.showToast("New 15-minute Share Code generated!", "success");
        this.startCountdown(res.expiresAt, res.pin);
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
      }
    }

    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;
    const pins = State.getPins();
    pins[p.id] = { pin, expiresAt };
    State.setPins(pins);

    UI.showToast("New 15-minute Share Code generated!", "success");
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
          this.cachedActivePin = null;
          document.getElementById("active-pin-box").classList.add("hidden");
          document.getElementById("no-pin-box").classList.remove("hidden");
          return;
        }
      } catch (err) {
        console.warn("Could not fetch active pin:", err);
      }
    }

    const pins = State.getPins();
    const pinData = pins[p.id];
    if (pinData && pinData.expiresAt > Date.now()) {
      this.startCountdown(pinData.expiresAt, pinData.pin);
    } else {
      this.cachedActivePin = null;
      document.getElementById("active-pin-box").classList.add("hidden");
      document.getElementById("no-pin-box").classList.remove("hidden");
    }
  },

  startCountdown(expiresAt, pin) {
    if (State.activeTimer) clearInterval(State.activeTimer);
    this.cachedActivePin = { pin, expiresAt };

    document.getElementById("display-pin-code").textContent = pin;
    document.getElementById("active-pin-box").classList.remove("hidden");
    document.getElementById("no-pin-box").classList.add("hidden");

    const timerElem = document.getElementById("pin-countdown-timer");

    const updateTimer = () => {
      const remainingMs = expiresAt - Date.now();
      if (remainingMs <= 0) {
        clearInterval(State.activeTimer);
        this.cachedActivePin = null;
        document.getElementById("active-pin-box").classList.add("hidden");
        document.getElementById("no-pin-box").classList.remove("hidden");
        this.renderHome();
        UI.showToast("Share Code has expired. Generate a new one when needed.", "warning");
        return;
      }

      const totalSec = Math.floor(remainingMs / 1000);
      const min = Math.floor(totalSec / 60);
      const sec = totalSec % 60;
      const formatted = `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
      timerElem.textContent = formatted;

      const homeCd = document.getElementById("home-pin-countdown");
      if (homeCd) homeCd.textContent = `Expires in ${formatted}`;

      if (min < 3) {
        timerElem.classList.add("urgent");
      } else {
        timerElem.classList.remove("urgent");
      }
    };

    updateTimer();
    this.renderHome();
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
        UI.showToast("Consultation booked!", "success");
        await this.renderAppointments();
        this.renderHome();
        return true;
      } catch (err) {
        UI.showToast(err.message, "error");
        return false;
      }
    }

    const doctor = State.getUsers().find(u => u.id === parseInt(doctorId));
    if (!doctor) {
      UI.setFieldError("booking-doctor-select", "err-booking-doctor", "Please select a valid specialist doctor.");
      return false;
    }

    const appts = State.getAppointments();
    appts.unshift({
      id: Date.now(),
      patientId: p.id,
      patientName: p.name,
      patientCardId: p.patientCardId,
      doctorId: doctor.id,
      doctorName: formatDoctorName(doctor.name),
      hospitalName: doctor.hospitalName || (this.selectedHospital ? this.selectedHospital.name : "Meditrina Hospital"),
      department: doctor.department || this.selectedDepartment || "Physician",
      date,
      timeSlot,
      reason,
      status: "PENDING"
    });

    State.setAppointments(appts);
    UI.showToast("Consultation request submitted!", "success");
    await this.renderAppointments();
    this.renderHome();
    return true;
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

    this.cachedAppointments = appts || [];

    if (this.cachedAppointments.length === 0) {
      listElem.innerHTML = `<p class="text-muted text-center" style="padding: 16px;">No scheduled consultations yet. Use the Hospital Finder below to book one.</p>`;
      return;
    }

    listElem.innerHTML = this.cachedAppointments.map(a => `
      <div class="record-item" style="cursor: default;">
        <div>
          <div class="record-item-title">${formatDoctorName(a.doctorName)} ${a.department ? `<span class="badge badge-primary">${a.department}</span>` : ""}</div>
          <div class="record-item-sub">${a.hospitalName ? `${a.hospitalName} • ` : ""}${a.date || a.appointmentDate} at ${a.timeSlot} — <em>${a.reason || "General Checkup"}</em></div>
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
        <td><strong>${formatDoctorName(l.doctorName)}</strong></td>
        <td><code>${l.actionType || l.action}</code></td>
        <td>
          <span class="badge badge-${l.status === 'SUCCESS' ? 'success' : 'danger'}">
            ${l.status === 'SUCCESS' ? 'Granted' : 'Denied'}
          </span>
        </td>
        <td class="text-muted">${l.accessTime || l.timestamp}</td>
      </tr>
    `).join("");
  }
};

// ==========================================================================
// Doctor Portal (Appointment-First Consultation Workflow)
// ==========================================================================
const DoctorPortal = {
  cachedPatients: [],
  cachedAppointments: [],

  async render() {
    const d = State.currentUser;
    if (!d) return;

    document.getElementById("doctor-name-display").textContent = formatDoctorName(d.name);
    document.getElementById("doctor-summary-display").textContent =
      `${d.hospitalName || "Meditrina Hospital"} • ${d.department || "Physician"}`;

    document.getElementById("doc-prof-name").textContent = formatDoctorName(d.name);
    const hospEl = document.getElementById("doc-prof-hospital");
    if (hospEl) hospEl.textContent = `${d.hospitalName || "Meditrina Hospital"} (${d.department || "Physician"})`;
    document.getElementById("doc-prof-spec").textContent = d.specialization || "-";
    document.getElementById("doc-prof-license").textContent = d.licenseNo || "-";
    document.getElementById("doc-prof-email").textContent = d.email;

    await Promise.all([
      this.loadPatients(""),
      this.renderDoctorSchedule()
    ]);
    this.renderHome();
  },

  renderHome() {
    const grid = document.getElementById("doctor-home-grid");
    const listEl = document.getElementById("doctor-home-appointments");
    if (!grid || !listEl) return;

    const d = State.currentUser;
    const appts = this.cachedAppointments || [];
    const approvedCount = appts.filter(a => a.status === "APPROVED").length;
    const pendingCount = appts.filter(a => a.status === "PENDING").length;

    grid.innerHTML = `
      <div class="summary-tile">
        <div class="summary-tile-head"><span>Confirmed Consultations</span>${Icons.calendar()}</div>
        <div class="summary-tile-main text-success">${approvedCount}</div>
        <div class="summary-tile-sub">Ready to start by clicking Start Consultation below.</div>
      </div>
      <div class="summary-tile">
        <div class="summary-tile-head"><span>Pending Requests</span>${Icons.activity()}</div>
        <div class="summary-tile-main text-primary">${pendingCount}</div>
        <div class="summary-tile-sub">New patient booking requests awaiting confirmation.</div>
      </div>
      <div class="summary-tile">
        <div class="summary-tile-head"><span>Assigned Department</span>${Icons.hospital()}</div>
        <div class="summary-tile-main">${d.department || "Physician"}</div>
        <div class="summary-tile-sub">${d.hospitalName || "Meditrina Hospital"}</div>
      </div>
    `;

    const activeAppts = appts.filter(a => a.status !== "DECLINED");
    if (activeAppts.length === 0) {
      listEl.innerHTML = `<p class="text-muted text-center" style="padding: 20px;">No upcoming consultations assigned. Use Walk-in Lookup if a patient visits without a booking.</p>`;
      return;
    }

    listEl.innerHTML = activeAppts.map(a => `
      <div class="record-item" style="cursor: default;">
        <div>
          <div class="record-item-title">
            ${a.patientName}
            ${a.patientCardId ? `<span class="badge badge-primary">${a.patientCardId}</span>` : ""}
            <span class="badge badge-${a.status === 'APPROVED' ? 'success' : 'warning'}">${a.status}</span>
          </div>
          <div class="record-item-sub">${a.date || a.appointmentDate} at ${a.timeSlot} — <em>${a.reason || "Consultation"}</em></div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          ${a.status === "PENDING" ? `
            <button class="btn btn-sm btn-outline" onclick="DoctorPortal.updateAppointmentStatus(${a.id || a.appointmentId}, 'APPROVED')">Approve</button>
          ` : ""}
          <button class="btn btn-sm btn-primary" onclick="DoctorPortal.startConsultationFromAppointment(${a.patientId}, '${(a.patientName || "").replace(/'/g, "\\'")}', '${a.patientCardId || ""}')">
            Start Consultation
          </button>
        </div>
      </div>
    `).join("");
  },

  async loadPatients(searchQuery = "") {
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        this.cachedPatients = await API.getPatients();
      } catch (e) {
        this.cachedPatients = State.getUsers().filter(u => u.role === "PATIENT");
      }
    } else {
      this.cachedPatients = State.getUsers().filter(u => u.role === "PATIENT");
    }
    this.renderPatientCatalog(searchQuery);
  },

  renderPatientCatalog(searchQuery = "") {
    const container = document.getElementById("doctor-patients-catalog");
    if (!container) return;

    let patients = this.cachedPatients.length ? this.cachedPatients : State.getUsers().filter(u => u.role === "PATIENT");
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
        <button class="btn btn-sm btn-primary">Enter Share Code</button>
      </div>
    `).join("");
  },

  startConsultationFromAppointment(patientId, patientName, patientCardId) {
    let patient = this.cachedPatients.find(p => p.id === patientId)
      || State.getUsers().find(u => u.id === patientId);

    if (!patient) {
      patient = { id: patientId, name: patientName || "Patient", patientCardId: patientCardId || "" };
    } else if (!patient.patientCardId && patientCardId) {
      patient.patientCardId = patientCardId;
    }

    State.selectedPatientForDoctor = patient;
    document.getElementById("consent-modal-patient-name").textContent =
      `${patient.name}${patient.patientCardId ? ` (${patient.patientCardId})` : ""}`;
    document.getElementById("consent-pin-input").value = "";
    UI.showInlineAlert("consent-modal-error", "");
    UI.openModal("consent-modal");
  },

  openConsentPrompt(patientId) {
    const patient = this.cachedPatients.find(u => u.id === patientId)
      || State.getUsers().find(u => u.id === patientId);
    if (!patient) return;
    this.startConsultationFromAppointment(patient.id, patient.name, patient.patientCardId);
  },

  async verifyConsentPin() {
    const patient = State.selectedPatientForDoctor;
    const doctor = State.currentUser;
    const inputPin = document.getElementById("consent-pin-input").value.trim();
    UI.showInlineAlert("consent-modal-error", "");

    if (!/^\d{6}$/.test(inputPin)) {
      UI.showInlineAlert("consent-modal-error", "Please enter a valid 6-digit Share Code.");
      return;
    }

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        const res = await API.doctorVerifyPin(doctor.id, patient.patientCardId, inputPin);
        UI.closeModal("consent-modal");
        UI.showToast("Share Code verified! Records unlocked.", "success");
        State.cachedDecryptedRecords = res.records;
        State.selectedPatientForDoctor = res.patient;
        this.openDecryptedVault(res.patient, res.records);
        return;
      } catch (err) {
        UI.showInlineAlert("consent-modal-error", err.message || "Invalid or expired Share Code.");
        return;
      }
    }

    const pins = State.getPins();
    const pinData = pins[patient.id];
    const isValid = pinData && pinData.pin === inputPin && pinData.expiresAt > Date.now();

    if (isValid) {
      State.addAuditLog(patient.id, doctor.id, formatDoctorName(doctor.name), "VIEW_HISTORY", "SUCCESS");
      UI.closeModal("consent-modal");
      UI.showToast("Share Code verified! Records unlocked.", "success");
      this.openDecryptedVault(patient);
    } else {
      State.addAuditLog(patient.id, doctor.id, formatDoctorName(doctor.name), "VIEW_HISTORY", "FAILED");
      UI.showInlineAlert("consent-modal-error", "Invalid or expired Share Code. Ask the patient for a new 15-minute code.");
    }
  },

  openDecryptedVault(patient, preloadedRecords) {
    document.getElementById("vault-patient-title").textContent = `Patient Records: ${patient.name}`;
    document.getElementById("vault-patient-sub").textContent =
      `ID: ${patient.patientCardId} | Blood: ${patient.bloodGroup || "-"} | Allergies: ${patient.allergies || "None"}`;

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
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px; gap: 8px; flex-wrap: wrap;">
          <strong style="color: var(--dark);">${r.diagnosis}</strong>
          <span class="text-muted" style="font-size: 0.82rem;">${r.visitDate} (${formatDoctorName(r.doctorName)})</span>
        </div>
        <p style="font-size: 0.88rem; color: #475569; margin-bottom: 10px;">${r.notes}</p>
        ${r.medicines && r.medicines.length ? `
          <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px;">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--primary); text-transform: uppercase;">Prescribed Medication</div>
            <ul style="padding-left: 18px; margin-top: 4px; font-size: 0.84rem;">
              ${r.medicines.map(m => `<li><strong>${m.name}</strong> — ${m.dosage} (${m.frequency})</li>`).join("")}
            </ul>
          </div>
        ` : ""}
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
          visitDate: getTodayISO(),
          diagnosis,
          notes,
          instructions: "Follow prescribed instructions",
          medicines: medicineList
        });

        UI.showToast("Visit record and prescription saved!", "success");
        UI.closeModal("add-record-modal");
        const updated = await API.getRecords(patient.id);
        this.renderDecryptedTimeline(patient.id, updated);
        return true;
      } catch (err) {
        UI.showToast(err.message, "error");
        return false;
      }
    }

    const records = State.getRecords();
    records.unshift({
      id: Date.now(),
      patientId: patient.id,
      doctorId: doctor.id,
      doctorName: formatDoctorName(doctor.name),
      visitDate: getTodayISO(),
      diagnosis,
      notes,
      instructions: "Follow prescribed instructions",
      medicines: medicineList
    });

    State.setRecords(records);
    State.addAuditLog(patient.id, doctor.id, formatDoctorName(doctor.name), "ADD_VISIT_RECORD", "SUCCESS");

    UI.showToast("Visit record and prescription saved!", "success");
    UI.closeModal("add-record-modal");
    this.renderDecryptedTimeline(patient.id);
    return true;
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

    this.cachedAppointments = appts || [];

    if (this.cachedAppointments.length === 0) {
      container.innerHTML = `<p class="text-muted text-center" style="padding: 24px;">No appointment requests scheduled.</p>`;
      return;
    }

    container.innerHTML = this.cachedAppointments.map(a => `
      <div class="record-item" style="cursor: default;">
        <div>
          <div class="record-item-title">
            ${a.patientName}
            ${a.patientCardId ? `<span class="badge badge-primary">${a.patientCardId}</span>` : ""}
          </div>
          <div class="record-item-sub">${a.date || a.appointmentDate} at ${a.timeSlot} — <em>${a.reason || "Consultation"}</em></div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          ${a.status === 'PENDING' ? `
            <button class="btn btn-sm btn-success" onclick="DoctorPortal.updateAppointmentStatus(${a.id || a.appointmentId}, 'APPROVED')">Approve</button>
            <button class="btn btn-sm btn-danger" onclick="DoctorPortal.updateAppointmentStatus(${a.id || a.appointmentId}, 'DECLINED')">Decline</button>
          ` : `
            <span class="badge badge-${a.status === 'APPROVED' ? 'success' : 'danger'}">${a.status}</span>
          `}
          ${a.status !== 'DECLINED' ? `
            <button class="btn btn-sm btn-primary" onclick="DoctorPortal.startConsultationFromAppointment(${a.patientId}, '${(a.patientName || "").replace(/'/g, "\\'")}', '${a.patientCardId || ""}')">
              Start Consultation
            </button>
          ` : ""}
        </div>
      </div>
    `).join("");
  },

  async updateAppointmentStatus(apptId, status) {
    if (status === "DECLINED") {
      const ok = await UI.confirm({
        title: "Decline Appointment",
        message: "Are you sure you want to decline this consultation request?",
        confirmText: "Decline",
        danger: true
      });
      if (!ok) return;
    }

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        await API.updateAppointmentStatus(apptId, status);
        UI.showToast(`Appointment ${status.toLowerCase()}!`, "success");
        await this.renderDoctorSchedule();
        this.renderHome();
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    const appts = State.getAppointments();
    const appt = appts.find(a => a.id === apptId);
    if (appt) {
      appt.status = status;
      State.setAppointments(appts);
      UI.showToast(`Appointment ${status.toLowerCase()}!`, "success");
      await this.renderDoctorSchedule();
      this.renderHome();
    }
  }
};

// ==========================================================================
// Admin Portal
// ==========================================================================
const AdminPortal = {
  pendingCount: 0,
  activeCount: 0,
  patientsCount: 0,

  async render() {
    await Promise.all([
      this.renderDoctorsDirectories(),
      this.renderPatientsList()
    ]);
    this.renderHome();
  },

  renderHome() {
    const grid = document.getElementById("admin-home-grid");
    if (!grid) return;

    grid.innerHTML = `
      <div class="summary-tile">
        <div class="summary-tile-head"><span>Pending Doctor Approvals</span>${Icons.shield()}</div>
        <div class="summary-tile-main ${this.pendingCount > 0 ? "text-danger" : "text-success"}">${this.pendingCount}</div>
        <div class="summary-tile-sub">New practitioner accounts waiting for license verification.</div>
        <div><button class="btn btn-sm btn-primary" onclick="Router.go('#/admin/doctors')">Review Doctors</button></div>
      </div>
      <div class="summary-tile">
        <div class="summary-tile-head"><span>Approved Doctors</span>${Icons.stethoscope()}</div>
        <div class="summary-tile-main">${this.activeCount}</div>
        <div class="summary-tile-sub">Active doctors across 2 partner hospitals &amp; 5 departments.</div>
        <div><button class="btn btn-sm btn-outline" onclick="Router.go('#/admin/doctors')">View Staff</button></div>
      </div>
      <div class="summary-tile">
        <div class="summary-tile-head"><span>Registered Patients</span>${Icons.users()}</div>
        <div class="summary-tile-main">${this.patientsCount}</div>
        <div class="summary-tile-sub">Patients registered on MediVault (clinical records remain private).</div>
        <div><button class="btn btn-sm btn-outline" onclick="Router.go('#/admin/patients')">View Patients</button></div>
      </div>
    `;
  },

  async renderDoctorsDirectories() {
    const pendingEl = document.getElementById("admin-pending-doctors");
    const activeEl = document.getElementById("admin-active-doctors");
    if (!pendingEl || !activeEl) return;

    let allDocs = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        allDocs = await API.getAdminDoctors();
      } catch (e) {
        allDocs = State.getUsers().filter(u => u.role === "DOCTOR");
      }
    } else {
      allDocs = State.getUsers().filter(u => u.role === "DOCTOR");
    }

    const pending = allDocs.filter(d => d.status === "PENDING");
    const approved = allDocs.filter(d => d.status === "APPROVED");
    this.pendingCount = pending.length;
    this.activeCount = approved.length;

    pendingEl.innerHTML = pending.length === 0
      ? `<p class="text-muted text-center" style="padding: 18px;">No pending doctor registration requests.</p>`
      : pending.map(doc => `
        <div class="record-item" style="cursor: default;">
          <div>
            <div class="record-item-title">${formatDoctorName(doc.name)} <span class="badge badge-primary">${doc.department || "Physician"}</span></div>
            <div class="record-item-sub">${doc.hospitalName || "Meditrina Hospital"} | Spec: <strong>${doc.specialization}</strong> | License: <strong>${doc.licenseNo}</strong> | ${doc.email}</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-sm btn-success" onclick="AdminPortal.approveDoctor(${doc.id})">Approve</button>
            <button class="btn btn-sm btn-danger" onclick="AdminPortal.declineDoctor(${doc.id})">Decline</button>
          </div>
        </div>
      `).join("");

    activeEl.innerHTML = approved.map(d => `
      <div class="record-item" style="cursor: default;">
        <div>
          <div class="record-item-title">${formatDoctorName(d.name)} <span class="badge badge-success">Active</span> <span class="badge badge-primary">${d.department || "Physician"}</span></div>
          <div class="record-item-sub">${d.hospitalName || "Meditrina Hospital"} | Spec: ${d.specialization} | License: ${d.licenseNo} | ${d.email}</div>
        </div>
      </div>
    `).join("");
  },

  async approveDoctor(doctorId) {
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        await API.updateDoctorStatus(doctorId, "APPROVE");
        UI.showToast("Doctor account approved!", "success");
        await this.render();
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    const users = State.getUsers();
    const doc = users.find(u => u.id === doctorId);
    if (doc) {
      doc.status = "APPROVED";
      State.setUsers(users);
      UI.showToast(`${formatDoctorName(doc.name)} has been approved!`, "success");
      await this.render();
    }
  },

  async declineDoctor(doctorId) {
    const ok = await UI.confirm({
      title: "Decline Doctor Registration",
      message: "Are you sure you want to decline this doctor registration request?",
      confirmText: "Decline Doctor",
      danger: true
    });
    if (!ok) return;

    if (typeof API !== "undefined" && API.isOnline) {
      try {
        await API.updateDoctorStatus(doctorId, "DECLINE");
        UI.showToast("Doctor registration declined.", "info");
        await this.render();
        return;
      } catch (err) {
        UI.showToast(err.message, "error");
        return;
      }
    }

    let users = State.getUsers();
    users = users.filter(u => u.id !== doctorId);
    State.setUsers(users);
    UI.showToast("Doctor registration declined and removed.", "info");
    await this.render();
  },

  async renderPatientsList() {
    const container = document.getElementById("admin-registered-patients");
    if (!container) return;

    let patients = [];
    if (typeof API !== "undefined" && API.isOnline) {
      try {
        patients = await API.getPatients();
      } catch (e) {
        patients = State.getUsers().filter(u => u.role === "PATIENT");
      }
    } else {
      patients = State.getUsers().filter(u => u.role === "PATIENT");
    }

    this.patientsCount = patients.length;

    container.innerHTML = patients.map(p => `
      <div class="record-item" style="cursor: default;">
        <div>
          <div class="record-item-title">${p.name} <span class="badge badge-primary">${p.patientCardId}</span></div>
          <div class="record-item-sub">DOB: ${p.dob || "-"} | Blood: ${p.bloodGroup || "-"} | Allergies: ${p.allergies || "None"} | ${p.email}</div>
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

  // Browser Back / Forward History Support
  window.addEventListener("hashchange", () => {
    Router.applyCurrentRoute();
  });

  // Set Date Limits (No booking dates in past; no future DOB)
  const bookingDateEl = document.getElementById("booking-date");
  if (bookingDateEl) bookingDateEl.min = getTodayISO();
  const regDobEl = document.getElementById("reg-dob");
  if (regDobEl) regDobEl.max = getTodayISO();

  // Password Visibility Toggles
  document.querySelectorAll("[data-toggle-pw]").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-pw");
      const input = document.getElementById(targetId);
      if (!input) return;
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
      btn.innerHTML = showing ? Icons.eye() : Icons.eyeOff();
    });
  });

  // Sidebar Navigation Buttons (Updates Hash URL for Back/Refresh Support)
  document.querySelectorAll(".sidebar-nav .tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const route = btn.getAttribute("data-route");
      if (route) Router.go(route);
    });
  });

  // Clear inline field errors when typing
  document.querySelectorAll("input, select, textarea").forEach(el => {
    el.addEventListener("input", () => {
      el.classList.remove("is-invalid");
      const errId = `err-${el.id}`;
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = "";
    });
  });

  // Login Form Submit
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async e => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const pass = document.getElementById("login-password").value;

      UI.clearFieldErrors([["login-email", "err-login-email"], ["login-password", "err-login-password"]]);
      let valid = true;
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        UI.setFieldError("login-email", "err-login-email", "Please enter a valid email address.");
        valid = false;
      }
      if (!pass) {
        UI.setFieldError("login-password", "err-login-password", "Please enter your password.");
        valid = false;
      }
      if (!valid) return;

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
      UI.clearFieldErrors([["login-email", "err-login-email"], ["login-password", "err-login-password"]]);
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
      UI.showInlineAlert("register-inline-alert", "");
    });
  }

  // Registration Form Submit (with Field-by-Field Inline Validation)
  const regForm = document.getElementById("registration-form");
  if (regForm) {
    regForm.addEventListener("submit", async e => {
      e.preventDefault();
      const role = document.getElementById("reg-role").value;
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const password = document.getElementById("reg-password").value;

      UI.clearFieldErrors([
        ["reg-name", "err-reg-name"],
        ["reg-email", "err-reg-email"],
        ["reg-password", "err-reg-password"],
        ["reg-card-id", "err-reg-card-id"],
        ["reg-dob", "err-reg-dob"],
        ["reg-license", "err-reg-license"],
        ["reg-spec", "err-reg-spec"]
      ]);

      let valid = true;
      if (name.length < 2) {
        UI.setFieldError("reg-name", "err-reg-name", "Enter your full name (at least 2 characters).");
        valid = false;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        UI.setFieldError("reg-email", "err-reg-email", "Enter a valid email address (e.g. name@example.com).");
        valid = false;
      }
      if (password.length < 6) {
        UI.setFieldError("reg-password", "err-reg-password", "Password must be at least 6 characters long.");
        valid = false;
      }

      if (role === "PATIENT") {
        const cardId = document.getElementById("reg-card-id").value.trim();
        const dob = document.getElementById("reg-dob").value;
        const blood = document.getElementById("reg-blood").value;
        const allergies = document.getElementById("reg-allergies").value.trim();

        if (!/^[A-Za-z]{2}\d{6}$/.test(cardId)) {
          UI.setFieldError("reg-card-id", "err-reg-card-id", "Must be 2 letters followed by 6 digits (e.g. PA123456).");
          valid = false;
        }
        if (!dob) {
          UI.setFieldError("reg-dob", "err-reg-dob", "Please select your date of birth.");
          valid = false;
        } else if (dob > getTodayISO()) {
          UI.setFieldError("reg-dob", "err-reg-dob", "Date of birth cannot be in the future.");
          valid = false;
        }

        if (!valid) return;
        await Auth.registerPatient({ name, email, password, patientCardId: cardId, dob, bloodGroup: blood, allergies });
      } else {
        const hospitalId = document.getElementById("reg-hospital")?.value || "1";
        const department = document.getElementById("reg-department")?.value || "Physician";
        const spec = document.getElementById("reg-spec").value.trim();
        const license = document.getElementById("reg-license").value.trim();

        if (!license) {
          UI.setFieldError("reg-license", "err-reg-license", "Medical license number is required.");
          valid = false;
        }
        if (!spec) {
          UI.setFieldError("reg-spec", "err-reg-spec", "Medical specialization is required.");
          valid = false;
        }

        if (!valid) return;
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

  // Patient: Book Appointment Form (blocks past dates + clear inline errors)
  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", async e => {
      e.preventDefault();
      const docId = document.getElementById("booking-doctor-select").value;
      const date = document.getElementById("booking-date").value;
      const timeSlot = document.getElementById("booking-time").value;
      const reason = document.getElementById("booking-reason").value.trim();

      UI.clearFieldErrors([
        ["booking-doctor-select", "err-booking-doctor"],
        ["booking-date", "err-booking-date"],
        ["booking-reason", "err-booking-reason"]
      ]);

      let valid = true;
      if (!docId) {
        UI.setFieldError("booking-doctor-select", "err-booking-doctor", "Please select an available specialist doctor.");
        valid = false;
      }
      if (!date) {
        UI.setFieldError("booking-date", "err-booking-date", "Please select a consultation date.");
        valid = false;
      } else if (date < getTodayISO()) {
        UI.setFieldError("booking-date", "err-booking-date", "Appointment date cannot be in the past.");
        valid = false;
      }
      if (!reason) {
        UI.setFieldError("booking-reason", "err-booking-reason", "Please briefly describe your reason for visiting.");
        valid = false;
      }
      if (!valid) return;

      const ok = await PatientPortal.bookAppointment(docId, date, timeSlot, reason);
      if (ok) {
        bookingForm.reset();
        const dateEl = document.getElementById("booking-date");
        if (dateEl) dateEl.min = getTodayISO();
      }
    });
  }

  // Doctor: Walk-in Search Patients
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
        <input type="text" class="form-control med-name" placeholder="Medicine Name">
        <input type="text" class="form-control med-dosage" placeholder="Dosage (e.g. 500mg)">
        <input type="text" class="form-control med-freq" placeholder="Frequency">
        <button type="button" class="btn btn-sm btn-danger" onclick="this.parentElement.remove()">Remove</button>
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

      UI.clearFieldErrors([["record-diagnosis", "err-record-diagnosis"], ["record-notes", "err-record-notes"]]);
      let valid = true;
      if (!diagnosis) {
        UI.setFieldError("record-diagnosis", "err-record-diagnosis", "Clinical diagnosis is required.");
        valid = false;
      }
      if (!notes) {
        UI.setFieldError("record-notes", "err-record-notes", "Doctor notes & observations are required.");
        valid = false;
      }
      if (!valid) return;

      const medicineRows = document.querySelectorAll(".medicine-entry-row");
      const medicines = [];
      medicineRows.forEach(row => {
        const name = row.querySelector(".med-name").value.trim();
        const dosage = row.querySelector(".med-dosage").value.trim();
        const frequency = row.querySelector(".med-freq").value.trim();
        if (name) medicines.push({ name, dosage, frequency, duration: "" });
      });

      const ok = await DoctorPortal.saveNewVisitRecord(diagnosis, notes, medicines);
      if (ok) {
        addRecordForm.reset();
        document.getElementById("prescribed-meds-container").innerHTML = "";
      }
    });
  }
});
