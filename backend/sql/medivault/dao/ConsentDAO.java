package com.medivault.dao;

import com.medivault.util.DBConnection;
import java.sql.*;
import java.util.Random;

public class ConsentDAO {

    public static class PinInfo {
        public String pin;
        public long expiresAt;
        public long remainingSeconds;

        public PinInfo(String pin, long expiresAt, long remainingSeconds) {
            this.pin = pin;
            this.expiresAt = expiresAt;
            this.remainingSeconds = remainingSeconds;
        }
    }

    /** Generates a fresh 6-digit PIN for the patient, valid for 15 minutes. */
    public PinInfo generatePin(int patientId) throws SQLException {
        Random rand = new Random();
        int pinInt = 100000 + rand.nextInt(900000);
        String pin = String.valueOf(pinInt);

        String sql = "INSERT INTO consent_pins (patient_id, pin, expires_at) " +
                     "VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE)) " +
                     "ON DUPLICATE KEY UPDATE pin = VALUES(pin), expires_at = VALUES(expires_at)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, patientId);
            ps.setString(2, pin);
            ps.executeUpdate();
        }

        return getValidPinInfo(patientId);
    }

    /** Returns active valid PIN info, or null if expired or not set. */
    public PinInfo getValidPinInfo(int patientId) throws SQLException {
        String sql = "SELECT pin, expires_at, TIMESTAMPDIFF(SECOND, NOW(), expires_at) AS rem_sec " +
                     "FROM consent_pins WHERE patient_id = ? AND expires_at > NOW()";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, patientId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    String pin = rs.getString("pin");
                    Timestamp exp = rs.getTimestamp("expires_at");
                    long remSec = rs.getLong("rem_sec");
                    return new PinInfo(pin, exp.getTime(), Math.max(0, remSec));
                }
            }
        }
        return null;
    }

    /** Validates whether the provided PIN is valid and active for the patient. */
    public boolean validatePin(int patientId, String inputPin) throws SQLException {
        String sql = "SELECT 1 FROM consent_pins WHERE patient_id = ? AND pin = ? AND expires_at > NOW()";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, patientId);
            ps.setString(2, inputPin.trim());
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }
}
