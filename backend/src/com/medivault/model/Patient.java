package com.medivault.model;

public class Patient extends User {
    private String patientCardId; // 8 characters: 2 letters, 6 digits
    private String dob;         // yyyy-MM-dd
    private String bloodGroup;
    private String allergies;

    public Patient(int userId, String name, String email, String password,
                    String patientCardId, String dob, String bloodGroup, String allergies) {
        super(userId, name, email, password, "PATIENT");
        this.patientCardId = patientCardId;
        this.dob = dob;
        this.bloodGroup = bloodGroup;
        this.allergies = allergies;
    }

    public String getPatientCardId() { return patientCardId; }
    public String getDob() { return dob; }
    public String getBloodGroup() { return bloodGroup; }
    public String getAllergies() { return allergies; }

    @Override
    public String getSummary() {
        return getName() + " (ID: " + patientCardId + ") | Blood group: " + bloodGroup + " | Allergies: " +
               (allergies == null || allergies.isBlank() ? "None recorded" : allergies);
    }
}
