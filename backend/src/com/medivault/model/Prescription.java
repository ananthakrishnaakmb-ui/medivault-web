package com.medivault.model;

import java.util.ArrayList;
import java.util.List;

public class Prescription {
    private int prescriptionId;
    private int recordId;
    private String instructions;
    private List<Medicine> medicines = new ArrayList<>();

    public Prescription(int prescriptionId, int recordId, String instructions) {
        this.prescriptionId = prescriptionId;
        this.recordId = recordId;
        this.instructions = instructions;
    }

    public int getPrescriptionId() { return prescriptionId; }
    public int getRecordId() { return recordId; }
    public String getInstructions() { return instructions; }
    public List<Medicine> getMedicines() { return medicines; }

    public void setPrescriptionId(int prescriptionId) { this.prescriptionId = prescriptionId; }
    public void addMedicine(Medicine m) { medicines.add(m); }
}
