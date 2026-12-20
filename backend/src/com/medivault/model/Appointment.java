package com.medivault.model;

public class Appointment {
    private int id;
    private int patientId;
    private String patientName;
    private String patientCardId;
    private int doctorId;
    private String doctorName;
    private String hospitalName;
    private String department;
    private String date;
    private String timeSlot;
    private String reason;
    private String status;

    public Appointment(int id, int patientId, String patientName,
                       int doctorId, String doctorName, String date,
                       String timeSlot, String reason, String status) {
        this(id, patientId, patientName, "", doctorId, doctorName, "", "", date, timeSlot, reason, status);
    }

    public Appointment(int id, int patientId, String patientName, String patientCardId,
                       int doctorId, String doctorName, String hospitalName, String department,
                       String date, String timeSlot, String reason, String status) {
        this.id = id;
        this.patientId = patientId;
        this.patientName = patientName;
        this.patientCardId = patientCardId;
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.hospitalName = hospitalName;
        this.department = department;
        this.date = date;
        this.timeSlot = timeSlot;
        this.reason = reason;
        this.status = status;
    }

    public int getId() { return id; }
    public int getPatientId() { return patientId; }
    public String getPatientName() { return patientName; }
    public String getPatientCardId() { return patientCardId; }
    public int getDoctorId() { return doctorId; }
    public String getDoctorName() { return doctorName; }
    public String getHospitalName() { return hospitalName; }
    public String getDepartment() { return department; }
    public String getDate() { return date; }
    public String getTimeSlot() { return timeSlot; }
    public String getReason() { return reason; }
    public String getStatus() { return status; }

    public void setStatus(String status) { this.status = status; }
}
