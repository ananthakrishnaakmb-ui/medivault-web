package com.medivault.util;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Dedicated database connection manager for MediVault Web.
 * Connects exclusively to the isolated 'medivault_web' database.
 */
public class DBConnection {

    private static final String HOST = System.getProperty("DB_HOST", "localhost");
    private static final int PORT = Integer.getInteger("DB_PORT", 3306);
    public static final String DB_NAME = "medivault_web";
    private static final String USER = System.getProperty("DB_USER", "root");
    private static final String PASSWORD = System.getProperty("DB_PASS", "Unnikkuttan#369");

    private static final String SERVER_URL =
        "jdbc:mysql://" + HOST + ":" + PORT +
        "/?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&allowMultiQueries=true";

    private static final String DB_URL =
        "jdbc:mysql://" + HOST + ":" + PORT + "/" + DB_NAME +
        "?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&allowMultiQueries=true";

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(DB_URL, USER, PASSWORD);
    }

    public static Connection getServerConnection() throws SQLException {
        return DriverManager.getConnection(SERVER_URL, USER, PASSWORD);
    }

    /**
     * Automatically creates the 'medivault_web' database and runs schema.sql
     * if the database or tables do not exist yet, and ensures hospital/department schema migration.
     */
    public static synchronized void ensureDatabaseInitialized(String schemaFilePath) {
        try {
            // 1. Ensure medivault_web database exists
            try (Connection conn = getServerConnection();
                 Statement stmt = conn.createStatement()) {
                stmt.executeUpdate("CREATE DATABASE IF NOT EXISTS " + DB_NAME);
                System.out.println("[DBConnection] Database '" + DB_NAME + "' confirmed/created.");
            }

            // 2. Check if 'users' table exists
            boolean tablesExist = false;
            try (Connection conn = getConnection();
                 Statement stmt = conn.createStatement()) {
                stmt.executeQuery("SELECT 1 FROM users LIMIT 1");
                tablesExist = true;
            } catch (SQLException ignored) {
                // Table doesn't exist yet
            }

            if (!tablesExist) {
                System.out.println("[DBConnection] Initializing tables from schema: " + schemaFilePath);
                File schemaFile = new File(schemaFilePath);
                if (!schemaFile.exists()) {
                    schemaFile = new File("backend/sql/schema.sql");
                }
                if (!schemaFile.exists()) {
                    schemaFile = new File("sql/schema.sql");
                }

                if (schemaFile.exists()) {
                    StringBuilder sqlBuilder = new StringBuilder();
                    try (BufferedReader reader = new BufferedReader(new FileReader(schemaFile))) {
                        String line;
                        while ((line = reader.readLine()) != null) {
                            line = line.trim();
                            if (line.startsWith("--") || line.isEmpty()) continue;
                            sqlBuilder.append(line).append("\n");
                        }
                    } catch (IOException e) {
                        System.err.println("[DBConnection] Failed reading schema file: " + e.getMessage());
                        return;
                    }

                    try (Connection conn = getConnection();
                         Statement stmt = conn.createStatement()) {
                        String[] statements = sqlBuilder.toString().split(";");
                        for (String sql : statements) {
                            String trimmed = sql.trim();
                            if (!trimmed.isEmpty()) {
                                stmt.execute(trimmed);
                            }
                        }
                    }
                    System.out.println("[DBConnection] Tables and seed data successfully initialized in '" + DB_NAME + "'.");
                } else {
                    System.err.println("[DBConnection] Warning: schema.sql file not found at " + schemaFile.getAbsolutePath());
                }
            } else {
                System.out.println("[DBConnection] Tables already exist in '" + DB_NAME + "'. Checking migrations...");
                ensureHospitalFeatureMigrated();
            }

        } catch (SQLException e) {
            System.err.println("[DBConnection] Error during DB initialization: " + e.getMessage());
        }
    }

    /**
     * Safely adds the hospitals table, doctors.hospital_id / doctors.department columns,
     * and seeds the 2 hospitals + 5 department doctors without overwriting existing users.
     */
    private static void ensureHospitalFeatureMigrated() throws SQLException {
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement()) {

            // 1. Ensure hospitals table exists
            stmt.executeUpdate(
                "CREATE TABLE IF NOT EXISTS hospitals (" +
                "hospital_id INT AUTO_INCREMENT PRIMARY KEY, " +
                "name VARCHAR(120) NOT NULL UNIQUE, " +
                "location VARCHAR(120) NOT NULL, " +
                "description VARCHAR(255))"
            );

            // 2. Seed the 2 partner hospitals idempotently
            stmt.executeUpdate(
                "INSERT IGNORE INTO hospitals (hospital_id, name, location, description) VALUES " +
                "(1, 'MediCare City Hospital', 'Kochi, Kerala', 'Multi-Specialty Tertiary Care • 5 Specialty Departments'), " +
                "(2, 'Apollo Metro Medical Center', 'Trivandrum, Kerala', 'Super-Specialty Institute • 24/7 Emergency & Outpatient Care')"
            );

            // 3. Add hospital_id and department columns to doctors if missing
            DatabaseMetaData meta = conn.getMetaData();
            boolean hasHospitalId = columnExists(meta, "doctors", "hospital_id");
            boolean hasDepartment = columnExists(meta, "doctors", "department");

            if (!hasHospitalId) {
                stmt.executeUpdate("ALTER TABLE doctors ADD COLUMN hospital_id INT NULL AFTER user_id");
                stmt.executeUpdate("ALTER TABLE doctors ADD CONSTRAINT fk_doctors_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id) ON DELETE SET NULL");
            }
            if (!hasDepartment) {
                stmt.executeUpdate("ALTER TABLE doctors ADD COLUMN department VARCHAR(60) NOT NULL DEFAULT 'Physician' AFTER hospital_id");
            }

            // Ensure existing demo doctors have valid hospital & department
            stmt.executeUpdate("UPDATE doctors SET hospital_id = 1, department = 'Physician' WHERE user_id = 2 AND hospital_id IS NULL");
            stmt.executeUpdate("UPDATE doctors SET hospital_id = 2, department = 'Cardiac' WHERE user_id = 4 AND hospital_id IS NULL");
            stmt.executeUpdate("UPDATE doctors SET hospital_id = 1 WHERE hospital_id IS NULL");

            // 4. Seed doctors for all 5 departments across both hospitals (only if email doesn't exist)
            String[][] seedDocs = {
                {"Dr. Nair",             "doctor@medivault.com",        "1", "Physician",  "General Physician",           "DOC-1024"},
                {"Dr. Arjun Menon",      "arjun.cardiac@medivault.com", "1", "Cardiac",    "Senior Cardiologist",         "DOC-2102"},
                {"Dr. Meera Iyer",       "meera.gyn@medivault.com",     "1", "Gynecology", "Obstetrician & Gynecologist", "DOC-2103"},
                {"Dr. Vikram Rao",       "vikram.ortho@medivault.com",  "1", "Ortho",      "Orthopedic Surgeon",          "DOC-2104"},
                {"Dr. Kavitha Das",      "kavitha.nephro@medivault.com","1", "Nephrology", "Consultant Nephrologist",     "DOC-2105"},
                {"Dr. Rohan Kurian",     "rohan.physician@medivault.com","2","Physician",  "Internal Medicine",           "DOC-3101"},
                {"Dr. Priya Varma",      "priya.cardiac@medivault.com", "2", "Cardiac",    "Chief Cardiologist",          "DOC-3102"},
                {"Dr. Anitha Krishnan",  "anitha.gyn@medivault.com",    "2", "Gynecology", "Senior Gynecologist",         "DOC-3103"},
                {"Dr. Siddharth Pillai", "siddharth.ortho@medivault.com","2","Ortho",      "Joint & Spine Specialist",    "DOC-3104"},
                {"Dr. Deepa Menon",      "deepa.nephro@medivault.com",  "2", "Nephrology", "Renal Care Specialist",       "DOC-3105"}
            };

            for (String[] doc : seedDocs) {
                seedDoctorIfMissing(conn, doc[0], doc[1], Integer.parseInt(doc[2]), doc[3], doc[4], doc[5]);
            }
            System.out.println("[DBConnection] Hospitals & 5 departments verified in '" + DB_NAME + "'.");
        }
    }

    private static boolean columnExists(DatabaseMetaData meta, String table, String column) throws SQLException {
        try (ResultSet rs = meta.getColumns(DB_NAME, null, table, column)) {
            return rs.next();
        }
    }

    private static void seedDoctorIfMissing(Connection conn, String name, String email, int hospitalId,
                                            String department, String specialization, String licenseNo) throws SQLException {
        try (PreparedStatement check = conn.prepareStatement("SELECT user_id FROM users WHERE email = ?")) {
            check.setString(1, email);
            try (ResultSet rs = check.executeQuery()) {
                if (rs.next()) return;
            }
        }

        int userId;
        try (PreparedStatement insUser = conn.prepareStatement(
                "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, 'pass123', 'DOCTOR', 'APPROVED')",
                Statement.RETURN_GENERATED_KEYS)) {
            insUser.setString(1, name);
            insUser.setString(2, email);
            insUser.executeUpdate();
            try (ResultSet keys = insUser.getGeneratedKeys()) {
                if (!keys.next()) return;
                userId = keys.getInt(1);
            }
        }

        try (PreparedStatement insDoc = conn.prepareStatement(
                "INSERT INTO doctors (user_id, hospital_id, department, specialization, license_no) VALUES (?, ?, ?, ?, ?)")) {
            insDoc.setInt(1, userId);
            insDoc.setInt(2, hospitalId);
            insDoc.setString(3, department);
            insDoc.setString(4, specialization);
            insDoc.setString(5, licenseNo);
            insDoc.executeUpdate();
        }
    }
}
