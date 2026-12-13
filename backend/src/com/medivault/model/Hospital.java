package com.medivault.model;

import java.util.Arrays;
import java.util.List;

/**
 * Represents a partner hospital containing the 5 standard clinical departments:
 * Physician, Cardiac, Gynecology, Ortho, Nephrology.
 */
public class Hospital {
    public static final List<String> DEPARTMENTS = Arrays.asList(
        "Physician", "Cardiac", "Gynecology", "Ortho", "Nephrology"
    );

    private int hospitalId;
    private String name;
    private String location;
    private String description;
    private List<String> departments = DEPARTMENTS;

    public Hospital(int hospitalId, String name, String location, String description) {
        this.hospitalId = hospitalId;
        this.name = name;
        this.location = location;
        this.description = description;
    }

    public int getHospitalId() { return hospitalId; }
    public String getName() { return name; }
    public String getLocation() { return location; }
    public String getDescription() { return description; }
    public List<String> getDepartments() { return departments; }
}
