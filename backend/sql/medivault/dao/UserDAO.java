package com.medivault.dao;

import com.medivault.model.*;
import com.medivault.util.DBConnection;

import java.sql.*;

/**
 * Handles login and base user creation in medivault_web.
 */
public class UserDAO {

    /** Returns the logged-in User (as its real subclass), or null if invalid credentials. */
    public User login(String email, String password) throws SQLException {
        String sql = "SELECT user_id, role, status FROM users WHERE email = ? AND password = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, password);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                int userId = rs.getInt("user_id");
                String role = rs.getString("role");
                String status = rs.getString("status");

                if ("PENDING".equalsIgnoreCase(status)) {
                    throw new SQLException("Your account is pending administrator approval.");
                }
                if ("REJECTED".equalsIgnoreCase(status) || "DECLINED".equalsIgnoreCase(status)) {
                    throw new SQLException("Your account registration was declined by the administrator.");
                }

                return switch (role) {
                    case "PATIENT" -> new PatientDAO().findById(userId);
                    case "DOCTOR" -> new DoctorDAO().findById(userId);
                    case "ADMIN" -> findAdminById(userId);
                    default -> null;
                };
            }
        }
    }

    public Admin findAdminById(int userId) throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.password " +
                     "FROM users u JOIN admins a ON u.user_id = a.user_id WHERE u.user_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                return new Admin(rs.getInt("user_id"), rs.getString("name"),
                                  rs.getString("email"), rs.getString("password"));
            }
        }
    }

    /** Registers a brand-new row in `users` and returns the generated user_id. */
    public int insertBaseUser(String name, String email, String password, String role, String status) throws SQLException {
        String sql = "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, name);
            ps.setString(2, email);
            ps.setString(3, password);
            ps.setString(4, role);
            ps.setString(5, status == null ? "APPROVED" : status);
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getInt(1);
                }
                throw new SQLException("Failed to retrieve generated user_id");
            }
        }
    }

    public boolean emailExists(String email) throws SQLException {
        String sql = "SELECT 1 FROM users WHERE email = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }
}
