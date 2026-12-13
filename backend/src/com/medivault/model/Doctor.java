package com.medivault.model;

public class Doctor extends User {
    private String specialization;
    private String licenseNo;

    public Doctor(int userId, String name, String email, String password,
                   String specialization, String licenseNo) {
        super(userId, name, email, password, "DOCTOR");
        this.specialization = specialization;
        this.licenseNo = licenseNo;
    }

    public String getSpecialization() { return specialization; }
    public String getLicenseNo() { return licenseNo; }

    @Override
    public String getSummary() {
        return "Dr. " + getName() + " | " + specialization + " | License #" + licenseNo;
    }
}
