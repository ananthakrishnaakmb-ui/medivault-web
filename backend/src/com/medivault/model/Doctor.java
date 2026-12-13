package com.medivault.model;

public class Doctor extends User {
    private int hospitalId;
    private String hospitalName;
    private String department;
    private String specialization;
    private String licenseNo;

    public Doctor(int userId, String name, String email, String password,
                  String specialization, String licenseNo) {
        this(userId, name, email, password, 1, "MediCare City Hospital", "Physician", specialization, licenseNo);
    }

    public Doctor(int userId, String name, String email, String password,
                  int hospitalId, String hospitalName, String department,
                  String specialization, String licenseNo) {
        super(userId, name, email, password, "DOCTOR");
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.department = department;
        this.specialization = specialization;
        this.licenseNo = licenseNo;
    }

    public int getHospitalId() { return hospitalId; }
    public String getHospitalName() { return hospitalName; }
    public String getDepartment() { return department; }
    public String getSpecialization() { return specialization; }
    public String getLicenseNo() { return licenseNo; }

    @Override
    public String getSummary() {
        return "Dr. " + getName() + " | " + department + " @ " + hospitalName + " | License #" + licenseNo;
    }
}
