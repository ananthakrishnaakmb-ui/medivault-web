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

            // 2. Seed/sync the 2 partner hospitals idempotently
            stmt.executeUpdate(
                "INSERT INTO hospitals (hospital_id, name, location, description) VALUES " +
                "(1, 'Meditrina Hospital', 'Kollam, Kerala', 'Multi-Specialty Tertiary Care • 5 Specialty Departments'), " +
                "(2, 'N S Hospital', 'Kollam, Kerala', 'Super-Specialty Institute • 24/7 Emergency & Outpatient Care') " +
                "ON DUPLICATE KEY UPDATE name = VALUES(name), location = VALUES(location), description = VALUES(description)"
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

            // 4. Seed 5 approved doctors per department across both hospitals (50 doctors total)
            String[][] seedDocs = {
                // Hospital 1: Meditrina Hospital — Physician (5)
                {"Dr. Nair",                 "doctor@medivault.com",          "1", "Physician",  "General Physician",             "DOC-1024"},
                {"Dr. Suresh Babu",          "suresh.physician@medivault.com","1", "Physician",  "Internal Medicine Specialist",  "DOC-2111"},
                {"Dr. Lakshmi Menon",        "lakshmi.physician@medivault.com","1","Physician",  "Family Medicine Consultant",    "DOC-2112"},
                {"Dr. Manoj Varghese",       "manoj.physician@medivault.com", "1", "Physician",  "Diabetology & General Medicine","DOC-2113"},
                {"Dr. Rekha Pillai",         "rekha.physician@medivault.com", "1", "Physician",  "Senior General Physician",      "DOC-2114"},
                // Hospital 1: Meditrina Hospital — Cardiac (5)
                {"Dr. Arjun Menon",          "arjun.cardiac@medivault.com",   "1", "Cardiac",    "Senior Cardiologist",           "DOC-2102"},
                {"Dr. Harishankar K",        "hari.cardiac@medivault.com",    "1", "Cardiac",    "Interventional Cardiologist",   "DOC-2211"},
                {"Dr. Nandini Varma",        "nandini.cardiac@medivault.com", "1", "Cardiac",    "Clinical Cardiologist",         "DOC-2212"},
                {"Dr. Rajeshwari Nair",      "rajeshwari.cardiac@medivault.com","1","Cardiac",   "Pediatric Cardiologist",        "DOC-2213"},
                {"Dr. Vivek Nambiar",        "vivek.cardiac@medivault.com",   "1", "Cardiac",    "Electrophysiologist",           "DOC-2214"},
                // Hospital 1: Meditrina Hospital — Gynecology (5)
                {"Dr. Meera Iyer",           "meera.gyn@medivault.com",       "1", "Gynecology", "Obstetrician & Gynecologist",   "DOC-2103"},
                {"Dr. Divya S",              "divya.gyn@medivault.com",       "1", "Gynecology", "Maternal Fetal Specialist",     "DOC-2311"},
                {"Dr. Sandhya Mohan",        "sandhya.gyn@medivault.com",     "1", "Gynecology", "Laparoscopic Gynecologist",     "DOC-2312"},
                {"Dr. Geetha Warrier",       "geetha.gyn@medivault.com",      "1", "Gynecology", "Senior Obstetrician",           "DOC-2313"},
                {"Dr. Remya George",         "remya.gyn@medivault.com",       "1", "Gynecology", "Fertility & Gynecology Consultant","DOC-2314"},
                // Hospital 1: Meditrina Hospital — Ortho (5)
                {"Dr. Vikram Rao",           "vikram.ortho@medivault.com",    "1", "Ortho",      "Orthopedic Surgeon",            "DOC-2104"},
                {"Dr. Kiran Chandran",       "kiran.ortho@medivault.com",     "1", "Ortho",      "Joint Replacement Surgeon",     "DOC-2411"},
                {"Dr. Nikhil Thomas",        "nikhil.ortho@medivault.com",    "1", "Ortho",      "Sports Medicine & Arthroscopy", "DOC-2412"},
                {"Dr. Pradeep Kumar",        "pradeep.ortho@medivault.com",   "1", "Ortho",      "Spine & Trauma Surgeon",        "DOC-2413"},
                {"Dr. Anoop Mathew",         "anoop.ortho@medivault.com",     "1", "Ortho",      "Pediatric Orthopedist",         "DOC-2414"},
                // Hospital 1: Meditrina Hospital — Nephrology (5)
                {"Dr. Kavitha Das",          "kavitha.nephro@medivault.com",  "1", "Nephrology", "Consultant Nephrologist",       "DOC-2105"},
                {"Dr. Biju Panicker",        "biju.nephro@medivault.com",     "1", "Nephrology", "Dialysis & Transplant Specialist","DOC-2511"},
                {"Dr. Sreeja Radhakrishnan", "sreeja.nephro@medivault.com",   "1", "Nephrology", "Clinical Nephrologist",         "DOC-2512"},
                {"Dr. Vinod Sankar",         "vinod.nephro@medivault.com",    "1", "Nephrology", "Renal Hypertension Specialist", "DOC-2513"},
                {"Dr. Ashwathy Raj",         "ashwathy.nephro@medivault.com", "1", "Nephrology", "Pediatric Nephrologist",        "DOC-2514"},

                // Hospital 2: N S Hospital — Physician (5)
                {"Dr. Rohan Kurian",         "rohan.physician@medivault.com", "2", "Physician",  "Internal Medicine",             "DOC-3101"},
                {"Dr. Mathew Joseph",        "mathew.physician@medivault.com","2", "Physician",  "Senior General Physician",      "DOC-3111"},
                {"Dr. Bindu Gopalan",        "bindu.physician@medivault.com", "2", "Physician",  "Consultant Physician",          "DOC-3112"},
                {"Dr. Fazil Rahman",         "fazil.physician@medivault.com", "2", "Physician",  "Geriatric & General Medicine",  "DOC-3113"},
                {"Dr. Maya Krishnan",        "maya.physician@medivault.com",  "2", "Physician",  "Infectious Disease & Medicine", "DOC-3114"},
                // Hospital 2: N S Hospital — Cardiac (5)
                {"Dr. Priya Varma",          "priya.cardiac@medivault.com",   "2", "Cardiac",    "Chief Cardiologist",            "DOC-3102"},
                {"Dr. Sanjay Menon",         "sanjay.cardiac@medivault.com",  "2", "Cardiac",    "Interventional Cardiologist",   "DOC-3211"},
                {"Dr. Jacob Cherian",        "jacob.cardiac@medivault.com",   "2", "Cardiac",    "Heart Failure Specialist",      "DOC-3212"},
                {"Dr. Sneha Rajan",          "sneha.cardiac@medivault.com",   "2", "Cardiac",    "Non-Invasive Cardiologist",     "DOC-3213"},
                {"Dr. Aditya Unni",          "aditya.cardiac@medivault.com",  "2", "Cardiac",    "Cardiovascular Specialist",     "DOC-3214"},
                // Hospital 2: N S Hospital — Gynecology (5)
                {"Dr. Anitha Krishnan",      "anitha.gyn@medivault.com",      "2", "Gynecology", "Senior Gynecologist",           "DOC-3103"},
                {"Dr. Shalini Namboodiri",   "shalini.gyn@medivault.com",     "2", "Gynecology", "Obstetrician & Gynecologist",   "DOC-3311"},
                {"Dr. Nisha Sebastian",      "nisha.gyn@medivault.com",       "2", "Gynecology", "High-Risk Pregnancy Specialist","DOC-3312"},
                {"Dr. Reshma Salim",         "reshma.gyn@medivault.com",      "2", "Gynecology", "Gynecologic Oncologist",        "DOC-3313"},
                {"Dr. Aparna Devi",          "aparna.gyn@medivault.com",      "2", "Gynecology", "Reproductive Medicine Specialist","DOC-3314"},
                // Hospital 2: N S Hospital — Ortho (5)
                {"Dr. Siddharth Pillai",     "siddharth.ortho@medivault.com", "2", "Ortho",      "Joint & Spine Specialist",      "DOC-3104"},
                {"Dr. Gokul Krishnan",       "gokul.ortho@medivault.com",     "2", "Ortho",      "Senior Orthopedic Surgeon",     "DOC-3411"},
                {"Dr. Tijo Abraham",         "tijo.ortho@medivault.com",      "2", "Ortho",      "Trauma & Fracture Specialist",  "DOC-3412"},
                {"Dr. Vishnu Prasad",        "vishnu.ortho@medivault.com",    "2", "Ortho",      "Sports & Knee Surgeon",         "DOC-3413"},
                {"Dr. Aparna Suresh",        "aparna.ortho@medivault.com",    "2", "Ortho",      "Spine & Rehab Specialist",      "DOC-3414"},
                // Hospital 2: N S Hospital — Nephrology (5)
                {"Dr. Deepa Menon",          "deepa.nephro@medivault.com",    "2", "Nephrology", "Renal Care Specialist",         "DOC-3105"},
                {"Dr. Krishnanunni R",       "krishnanunni.nephro@medivault.com","2","Nephrology","Senior Nephrologist",          "DOC-3511"},
                {"Dr. Fathima Beevi",        "fathima.nephro@medivault.com",  "2", "Nephrology", "Renal Transplant Physician",    "DOC-3512"},
                {"Dr. Rahul Dev",            "rahul.nephro@medivault.com",    "2", "Nephrology", "Dialysis Unit Head",            "DOC-3513"},
                {"Dr. Swapna Paul",          "swapna.nephro@medivault.com",   "2", "Nephrology", "Consultant Nephrologist",       "DOC-3514"}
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
