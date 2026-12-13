package com.medivault.model;

public class Medicine {
    private int medicineId;
    private int prescriptionId;
    private String name;
    private String dosage;
    private String frequency;
    private String duration;

    public Medicine(int medicineId, int prescriptionId, String name,
                     String dosage, String frequency, String duration) {
        this.medicineId = medicineId;
        this.prescriptionId = prescriptionId;
        this.name = name;
        this.dosage = dosage;
        this.frequency = frequency;
        this.duration = duration;
    }

    public int getMedicineId() { return medicineId; }
    public String getName() { return name; }
    public String getDosage() { return dosage; }
    public String getFrequency() { return frequency; }
    public String getDuration() { return duration; }

    @Override
    public String toString() {
        return name + " — " + dosage + ", " + frequency + ", for " + duration;
    }
}
