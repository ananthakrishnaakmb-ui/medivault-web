package com.medivault.model;

public class AuditLog {
    private int logId;
    private int patientId;
    private int doctorId;
    private String doctorName;  // convenience join field
    private String accessTime;  // timestamp string
    private String actionType;  // VIEW_HISTORY, ADD_RECORD, FAILED_ATTEMPT
    private String status;      // SUCCESS, FAILED_INVALID_PIN

    public AuditLog(int logId, int patientId, int doctorId, String doctorName, 
                    String accessTime, String actionType, String status) {
        this.logId = logId;
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.accessTime = accessTime;
        this.actionType = actionType;
        this.status = status;
    }

    public int getLogId() { return logId; }
    public int getPatientId() { return patientId; }
    public int getDoctorId() { return doctorId; }
    public String getDoctorName() { return doctorName; }
    public String getAccessTime() { return accessTime; }
    public String getActionType() { return actionType; }
    public String getStatus() { return status; }
}
