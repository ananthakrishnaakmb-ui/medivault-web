package com.medivault.model;

public class Admin extends User {

    public Admin(int userId, String name, String email, String password) {
        super(userId, name, email, password, "ADMIN");
    }

    @Override
    public String getSummary() {
        return getName() + " | System Administrator";
    }
}
