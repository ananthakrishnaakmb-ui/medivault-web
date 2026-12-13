package com.medivault.model;

public class MedicalRecord {
    private int recordId;
    private int patientId;
    private int doctorId;
    private String doctorName; // convenience field, filled in by DAO joins for display
    private String visitDate;  // yyyy-MM-dd
    private String diagnosis;
    private String notes;

    public MedicalRecord(int recordId, int patientId, int doctorId, String doctorName,
                          String visitDate, String diagnosis, String notes) {
        this.recordId = recordId;
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.visitDate = visitDate;
        this.diagnosis = diagnosis;
        this.notes = notes;
    }

    public int getRecordId() { return recordId; }
    public int getPatientId() { return patientId; }
    public int getDoctorId() { return doctorId; }
    public String getDoctorName() { return doctorName; }
    public String getVisitDate() { return visitDate; }
    public String getDiagnosis() { return diagnosis; }
    public String getNotes() { return notes; }

    public void setRecordId(int recordId) { this.recordId = recordId; }

    @Override
    public String toString() {
        return visitDate + " — " + diagnosis + " (Dr. " + doctorName + ")";
    }
}
