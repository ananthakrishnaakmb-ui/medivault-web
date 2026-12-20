package com.medivault.dao;

import com.medivault.model.Appointment;
import com.medivault.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class AppointmentDAO {

    private static final String BASE_SELECT =
        "SELECT a.appointment_id, a.patient_id, up.name AS patient_name, " +
        "COALESCE(p.patient_card_id, '') AS patient_card_id, " +
        "a.doctor_id, ud.name AS doctor_name, " +
        "COALESCE(h.name, 'MediCare City Hospital') AS hospital_name, " +
        "COALESCE(d.department, 'Physician') AS department, " +
        "a.appointment_date, a.time_slot, a.reason, a.status " +
        "FROM appointments a " +
        "JOIN users up ON a.patient_id = up.user_id " +
        "LEFT JOIN patients p ON a.patient_id = p.user_id " +
        "JOIN users ud ON a.doctor_id = ud.user_id " +
        "LEFT JOIN doctors d ON a.doctor_id = d.user_id " +
        "LEFT JOIN hospitals h ON d.hospital_id = h.hospital_id ";

    public int createAppointment(int patientId, int doctorId, String date, String timeSlot, String reason) throws SQLException {
        String sql = "INSERT INTO appointments (patient_id, doctor_id, appointment_date, time_slot, reason, status) " +
                     "VALUES (?, ?, ?, ?, ?, 'PENDING')";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, patientId);
            ps.setInt(2, doctorId);
            ps.setString(3, date);
            ps.setString(4, timeSlot);
            ps.setString(5, reason);
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getInt(1);
                }
                throw new SQLException("Failed to retrieve generated appointment ID");
            }
        }
    }

    public List<Appointment> findByPatient(int patientId) throws SQLException {
        String sql = BASE_SELECT + "WHERE a.patient_id = ? ORDER BY a.appointment_date DESC, a.appointment_id DESC";
        List<Appointment> list = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, patientId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    public List<Appointment> findByDoctor(int doctorId) throws SQLException {
        String sql = BASE_SELECT + "WHERE a.doctor_id = ? ORDER BY a.appointment_date DESC, a.appointment_id DESC";
        List<Appointment> list = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, doctorId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    public void updateStatus(int appointmentId, String status) throws SQLException {
        String sql = "UPDATE appointments SET status = ? WHERE appointment_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, appointmentId);
            ps.executeUpdate();
        }
    }

    private Appointment mapRow(ResultSet rs) throws SQLException {
        return new Appointment(
            rs.getInt("appointment_id"),
            rs.getInt("patient_id"),
            rs.getString("patient_name"),
            rs.getString("patient_card_id"),
            rs.getInt("doctor_id"),
            rs.getString("doctor_name"),
            rs.getString("hospital_name"),
            rs.getString("department"),
            rs.getString("appointment_date"),
            rs.getString("time_slot"),
            rs.getString("reason"),
            rs.getString("status")
        );
    }
}
