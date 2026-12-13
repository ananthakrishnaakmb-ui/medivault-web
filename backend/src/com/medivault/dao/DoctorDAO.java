package com.medivault.dao;

import com.medivault.model.Doctor;
import com.medivault.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DoctorDAO {

    public Doctor findById(int userId) throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.password, " +
                     "d.specialization, d.license_no " +
                     "FROM users u JOIN doctors d ON u.user_id = d.user_id " +
                     "WHERE u.user_id = ? AND u.status = 'APPROVED'";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                return mapRow(rs);
            }
        }
    }

    public List<Doctor> findAll() throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.password, " +
                     "d.specialization, d.license_no " +
                     "FROM users u JOIN doctors d ON u.user_id = d.user_id " +
                     "WHERE u.status = 'APPROVED' ORDER BY u.name";
        List<Doctor> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) results.add(mapRow(rs));
        }
        return results;
    }

    public static class DoctorInfo {
        public int id;
        public String name;
        public String email;
        public String specialization;
        public String licenseNo;
        public String status;

        public DoctorInfo(int id, String name, String email, String specialization, String licenseNo, String status) {
            this.id = id;
            this.name = name;
            this.email = email;
            this.specialization = specialization;
            this.licenseNo = licenseNo;
            this.status = status;
        }
    }

    public List<DoctorInfo> findAllForAdmin() throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.status, " +
                     "d.specialization, d.license_no " +
                     "FROM users u JOIN doctors d ON u.user_id = d.user_id ORDER BY u.user_id DESC";
        List<DoctorInfo> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) {
                results.add(new DoctorInfo(
                    rs.getInt("user_id"),
                    rs.getString("name"),
                    rs.getString("email"),
                    rs.getString("specialization"),
                    rs.getString("license_no"),
                    rs.getString("status")
                ));
            }
        }
        return results;
    }

    public int register(String name, String email, String password,
                         String specialization, String licenseNo) throws SQLException {
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                String userSql = "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, 'PENDING')";
                int userId;
                try (PreparedStatement ps = conn.prepareStatement(userSql, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setString(1, name);
                    ps.setString(2, email);
                    ps.setString(3, password);
                    ps.setString(4, "DOCTOR");
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        if (!keys.next()) {
                            throw new SQLException("Failed to retrieve generated user ID.");
                        }
                        userId = keys.getInt(1);
                    }
                }

                String doctorSql = "INSERT INTO doctors (user_id, specialization, license_no) VALUES (?, ?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(doctorSql)) {
                    ps.setInt(1, userId);
                    ps.setString(2, specialization);
                    ps.setString(3, licenseNo);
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

    public List<Doctor> findPendingDoctors() throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.password, " +
                     "d.specialization, d.license_no " +
                     "FROM users u JOIN doctors d ON u.user_id = d.user_id " +
                     "WHERE u.status = 'PENDING' ORDER BY u.name";
        List<Doctor> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) results.add(mapRow(rs));
        }
        return results;
    }

    public void approveDoctor(int doctorId) throws SQLException {
        String sql = "UPDATE users SET status = 'APPROVED' WHERE user_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, doctorId);
            ps.executeUpdate();
        }
    }

    public void declineDoctor(int doctorId) throws SQLException {
        String sql = "UPDATE users SET status = 'REJECTED' WHERE user_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, doctorId);
            ps.executeUpdate();
        }
    }

    private Doctor mapRow(ResultSet rs) throws SQLException {
        return new Doctor(
            rs.getInt("user_id"), rs.getString("name"), rs.getString("email"),
            rs.getString("password"), rs.getString("specialization"), rs.getString("license_no")
        );
    }
}
