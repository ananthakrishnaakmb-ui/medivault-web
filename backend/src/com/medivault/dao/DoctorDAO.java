package com.medivault.dao;

import com.medivault.model.Doctor;
import com.medivault.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DoctorDAO {

    private static final String BASE_SELECT =
        "SELECT u.user_id, u.name, u.email, u.password, " +
        "COALESCE(d.hospital_id, 1) AS hospital_id, " +
        "COALESCE(h.name, 'MediCare City Hospital') AS hospital_name, " +
        "COALESCE(d.department, 'Physician') AS department, " +
        "d.specialization, d.license_no " +
        "FROM users u " +
        "JOIN doctors d ON u.user_id = d.user_id " +
        "LEFT JOIN hospitals h ON d.hospital_id = h.hospital_id ";

    public Doctor findById(int userId) throws SQLException {
        String sql = BASE_SELECT + "WHERE u.user_id = ? AND u.status = 'APPROVED'";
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
        String sql = BASE_SELECT + "WHERE u.status = 'APPROVED' ORDER BY u.name";
        List<Doctor> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) results.add(mapRow(rs));
        }
        return results;
    }

    public List<Doctor> findByHospitalAndDepartment(Integer hospitalId, String department) throws SQLException {
        StringBuilder sql = new StringBuilder(BASE_SELECT + "WHERE u.status = 'APPROVED' ");
        if (hospitalId != null) {
            sql.append("AND d.hospital_id = ? ");
        }
        if (department != null && !department.isBlank()) {
            sql.append("AND LOWER(d.department) = LOWER(?) ");
        }
        sql.append("ORDER BY u.name");

        List<Doctor> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            int idx = 1;
            if (hospitalId != null) ps.setInt(idx++, hospitalId);
            if (department != null && !department.isBlank()) ps.setString(idx, department.trim());
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) results.add(mapRow(rs));
            }
        }
        return results;
    }

    public static class DoctorInfo {
        public int id;
        public String name;
        public String email;
        public int hospitalId;
        public String hospitalName;
        public String department;
        public String specialization;
        public String licenseNo;
        public String status;

        public DoctorInfo(int id, String name, String email, int hospitalId, String hospitalName,
                          String department, String specialization, String licenseNo, String status) {
            this.id = id;
            this.name = name;
            this.email = email;
            this.hospitalId = hospitalId;
            this.hospitalName = hospitalName;
            this.department = department;
            this.specialization = specialization;
            this.licenseNo = licenseNo;
            this.status = status;
        }
    }

    public List<DoctorInfo> findAllForAdmin() throws SQLException {
        String sql = "SELECT u.user_id, u.name, u.email, u.status, " +
                     "COALESCE(d.hospital_id, 1) AS hospital_id, " +
                     "COALESCE(h.name, 'MediCare City Hospital') AS hospital_name, " +
                     "COALESCE(d.department, 'Physician') AS department, " +
                     "d.specialization, d.license_no " +
                     "FROM users u " +
                     "JOIN doctors d ON u.user_id = d.user_id " +
                     "LEFT JOIN hospitals h ON d.hospital_id = h.hospital_id " +
                     "ORDER BY u.user_id DESC";
        List<DoctorInfo> results = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) {
                results.add(new DoctorInfo(
                    rs.getInt("user_id"),
                    rs.getString("name"),
                    rs.getString("email"),
                    rs.getInt("hospital_id"),
                    rs.getString("hospital_name"),
                    rs.getString("department"),
                    rs.getString("specialization"),
                    rs.getString("license_no"),
                    rs.getString("status")
                ));
            }
        }
        return results;
    }

    public int register(String name, String email, String password,
                        int hospitalId, String department,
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

                String doctorSql = "INSERT INTO doctors (user_id, hospital_id, department, specialization, license_no) VALUES (?, ?, ?, ?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(doctorSql)) {
                    ps.setInt(1, userId);
                    ps.setInt(2, hospitalId > 0 ? hospitalId : 1);
                    ps.setString(3, (department == null || department.isBlank()) ? "Physician" : department.trim());
                    ps.setString(4, specialization);
                    ps.setString(5, licenseNo);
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
        String sql = BASE_SELECT + "WHERE u.status = 'PENDING' ORDER BY u.name";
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
            rs.getInt("user_id"),
            rs.getString("name"),
            rs.getString("email"),
            rs.getString("password"),
            rs.getInt("hospital_id"),
            rs.getString("hospital_name"),
            rs.getString("department"),
            rs.getString("specialization"),
            rs.getString("license_no")
        );
    }
}
