package com.medivault.dao;

import com.medivault.model.Patient;
import com.medivault.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class PatientDAO {

    public Patient findById(int userId) throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.password, " +
                     "p.patient_card_id, p.dob, p.blood_group, p.allergies " +
                     "FROM users u JOIN patients p ON u.user_id = p.user_id " +
                     "WHERE u.user_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                return mapRow(rs);
            }
        }
    }

    public Patient findByCardId(String cardId) throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.password, " +
                     "p.patient_card_id, p.dob, p.blood_group, p.allergies " +
                     "FROM users u JOIN patients p ON u.user_id = p.user_id " +
                     "WHERE p.patient_card_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, cardId);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                return mapRow(rs);
            }
        }
    }

    public List<Patient> searchByName(String namePart) throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.password, " +
                     "p.patient_card_id, p.dob, p.blood_group, p.allergies " +
                     "FROM users u JOIN patients p ON u.user_id = p.user_id " +
                     "WHERE u.name LIKE ?";
        List<Patient> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, "%" + namePart + "%");
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) results.add(mapRow(rs));
            }
        }
        return results;
    }

    public List<Patient> findAll() throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.password, " +
                     "p.patient_card_id, p.dob, p.blood_group, p.allergies " +
                     "FROM users u JOIN patients p ON u.user_id = p.user_id ORDER BY u.name";
        List<Patient> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) results.add(mapRow(rs));
        }
        return results;
    }

    public int register(String name, String email, String password, String patientCardId,
                         String dob, String bloodGroup, String allergies) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                String userSql = "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, 'APPROVED')";
                int userId;
                try (PreparedStatement ps = conn.prepareStatement(userSql, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setString(1, name);
                    ps.setString(2, email);
                    ps.setString(3, password);
                    ps.setString(4, "PATIENT");
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        if (!keys.next()) {
                            throw new SQLException("Failed to retrieve generated user ID.");
                        }
                        userId = keys.getInt(1);
                    }
                }

                String patientSql = "INSERT INTO patients (user_id, patient_card_id, dob, blood_group, allergies) VALUES (?, ?, ?, ?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(patientSql)) {
                    ps.setInt(1, userId);
                    ps.setString(2, patientCardId);
                    ps.setString(3, dob);
                    ps.setString(4, bloodGroup);
                    ps.setString(5, allergies);
                    ps.executeUpdate();
                }

                conn.commit();
                return userId;
            } catch (SQLException ex) {
                conn.rollback();
                throw ex;
            }
        }
    }

    private Patient mapRow(ResultSet rs) throws SQLException {
        return new Patient(
            rs.getInt("user_id"), rs.getString("name"), rs.getString("email"),
            rs.getString("password"), rs.getString("patient_card_id"),
            rs.getString("dob"), rs.getString("blood_group"), rs.getString("allergies")
        );
    }
}
