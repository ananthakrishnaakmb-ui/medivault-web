package com.medivault.dao;

import com.medivault.model.AuditLog;
import com.medivault.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class AuditLogDAO {

    /** Writes a security audit trail log record to the database. */
    public void logAccess(int patientId, int doctorId, String actionType, String status) throws SQLException {
        String sql = "INSERT INTO audit_logs (patient_id, doctor_id, action_type, status) VALUES (?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, patientId);
            ps.setInt(2, doctorId);
            ps.setString(3, actionType);
            ps.setString(4, status);
            ps.executeUpdate();
        }
    }

    /** Retrieves all security audit records for a patient. */
    public List<AuditLog> findByPatient(int patientId) throws SQLException {
        String sql = "SELECT l.log_id, l.patient_id, l.doctor_id, u.name AS doctor_name, " +
                     "l.access_time, l.action_type, l.status " +
                     "FROM audit_logs l " +
                     "JOIN users u ON l.doctor_id = u.user_id " +
                     "WHERE l.patient_id = ? ORDER BY l.access_time DESC";
        List<AuditLog> logs = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, patientId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    logs.add(new AuditLog(
                        rs.getInt("log_id"),
                        rs.getInt("patient_id"),
                        rs.getInt("doctor_id"),
                        rs.getString("doctor_name"),
                        rs.getString("access_time"),
                        rs.getString("action_type"),
                        rs.getString("status")
                    ));
                }
            }
        }
        return logs;
    }

    /** Retrieves all security audit records for the entire system (admin view). */
    public List<AuditLog> findAll() throws SQLException {
        String sql = "SELECT l.log_id, l.patient_id, l.doctor_id, u.name AS doctor_name, " +
                     "l.access_time, l.action_type, l.status " +
                     "FROM audit_logs l " +
                     "JOIN users u ON l.doctor_id = u.user_id " +
                     "ORDER BY l.access_time DESC, l.log_id DESC LIMIT 100";
        List<AuditLog> logs = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) {
                logs.add(new AuditLog(
                    rs.getInt("log_id"),
                    rs.getInt("patient_id"),
                    rs.getInt("doctor_id"),
                    rs.getString("doctor_name"),
                    rs.getString("access_time"),
                    rs.getString("action_type"),
                    rs.getString("status")
                ));
            }
        }
        return logs;
    }
}
