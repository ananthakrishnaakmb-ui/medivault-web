package com.medivault.dao;

import com.medivault.model.*;
import com.medivault.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class MedicalRecordDAO {

    public static class RecordDTO {
        public int id;
        public int patientId;
        public int doctorId;
        public String doctorName;
        public String visitDate;
        public String diagnosis;
        public String notes;
        public String instructions;
        public List<MedicineDTO> medicines = new ArrayList<>();
    }

    public static class MedicineDTO {
        public String name;
        public String dosage;
        public String frequency;
        public String duration;

        public MedicineDTO(String name, String dosage, String frequency, String duration) {
            this.name = name;
            this.dosage = dosage;
            this.frequency = frequency;
            this.duration = duration;
        }
    }

    /** Returns all records for a patient along with their medicines and prescriptions. */
    public List<RecordDTO> findByPatient(int patientId) throws SQLException {
        String sql = "SELECT r.record_id, r.patient_id, r.doctor_id, u.name AS doctor_name, " +
                     "r.visit_date, r.diagnosis, r.notes, p.instructions, p.prescription_id " +
                     "FROM medical_records r " +
                     "JOIN users u ON r.doctor_id = u.user_id " +
                     "LEFT JOIN prescriptions p ON r.record_id = p.record_id " +
                     "WHERE r.patient_id = ? ORDER BY r.visit_date DESC, r.record_id DESC";
        List<RecordDTO> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, patientId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    RecordDTO dto = new RecordDTO();
                    dto.id = rs.getInt("record_id");
                    dto.patientId = rs.getInt("patient_id");
                    dto.doctorId = rs.getInt("doctor_id");
                    dto.doctorName = rs.getString("doctor_name");
                    dto.visitDate = rs.getString("visit_date");
                    dto.diagnosis = rs.getString("diagnosis");
                    dto.notes = rs.getString("notes");
                    dto.instructions = rs.getString("instructions");
                    int prescId = rs.getInt("prescription_id");
                    if (!rs.wasNull()) {
                        dto.medicines = loadMedicines(conn, prescId);
                    }
                    results.add(dto);
                }
            }
        }
        return results;
    }

    private List<MedicineDTO> loadMedicines(Connection conn, int prescriptionId) throws SQLException {
        String sql = "SELECT name, dosage, frequency, duration FROM medicines WHERE prescription_id = ?";
        List<MedicineDTO> list = new ArrayList<>();
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, prescriptionId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(new MedicineDTO(
                        rs.getString("name"),
                        rs.getString("dosage"),
                        rs.getString("frequency"),
                        rs.getString("duration")
                    ));
                }
            }
        }
        return list;
    }

    /** Saves a MedicalRecord, its Prescription, and its Medicines in a single transaction. */
    public int saveRecordWithPrescription(int patientId, int doctorId, String visitDate,
                                          String diagnosis, String notes, String instructions,
                                          List<MedicineDTO> medicines) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                // 1. Save record
                String recordSql = "INSERT INTO medical_records (patient_id, doctor_id, visit_date, diagnosis, notes) " +
                                   "VALUES (?, ?, ?, ?, ?)";
                int recordId;
                try (PreparedStatement ps = conn.prepareStatement(recordSql, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setInt(1, patientId);
                    ps.setInt(2, doctorId);
                    ps.setString(3, visitDate);
                    ps.setString(4, diagnosis);
                    ps.setString(5, notes);
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        if (!keys.next()) throw new SQLException("Failed to retrieve generated record ID.");
                        recordId = keys.getInt(1);
                    }
                }

                // 2. Save prescription
                if ((instructions != null && !instructions.isBlank()) || (medicines != null && !medicines.isEmpty())) {
                    String prescSql = "INSERT INTO prescriptions (record_id, instructions) VALUES (?, ?)";
                    int prescriptionId;
                    try (PreparedStatement ps = conn.prepareStatement(prescSql, Statement.RETURN_GENERATED_KEYS)) {
                        ps.setInt(1, recordId);
                        ps.setString(2, instructions != null ? instructions : "");
                        ps.executeUpdate();
                        try (ResultSet keys = ps.getGeneratedKeys()) {
                            if (!keys.next()) throw new SQLException("Failed to retrieve generated prescription ID.");
                            prescriptionId = keys.getInt(1);
                        }
                    }

                    // 3. Save medicines
                    if (medicines != null && !medicines.isEmpty()) {
                        String medSql = "INSERT INTO medicines (prescription_id, name, dosage, frequency, duration) " +
                                         "VALUES (?, ?, ?, ?, ?)";
                        try (PreparedStatement ps = conn.prepareStatement(medSql)) {
                            for (MedicineDTO m : medicines) {
                                ps.setInt(1, prescriptionId);
                                ps.setString(2, m.name);
                                ps.setString(3, m.dosage != null ? m.dosage : "");
                                ps.setString(4, m.frequency != null ? m.frequency : "");
                                ps.setString(5, m.duration != null ? m.duration : "");
                                ps.addBatch();
                            }
                            ps.executeBatch();
                        }
                    }
                }

                conn.commit();
                return recordId;
            } catch (SQLException ex) {
                conn.rollback();
                throw ex;
            }
        }
    }
}
