package com.medivault.model;

/**
 * Abstract base class for everyone who can log into MediVault.
 * Patient, Doctor and Admin all extend this — matches the class diagram.
 */
public abstract class User {
    private int userId;
    private String name;
    private String email;
    private String password; // NOTE: plain text for course-project simplicity.
                              // In a real system this must be hashed (e.g. BCrypt).
    private String role;     // "PATIENT", "DOCTOR", or "ADMIN"

    public User(int userId, String name, String email, String password, String role) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
    }

    public int getUserId() { return userId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public String getRole() { return role; }

    public void setUserId(int userId) { this.userId = userId; }

    /** Each subclass describes itself differently in the UI. */
    public abstract String getSummary();

    @Override
    public String toString() {
        return name + " (" + role + ")";
    }
}
