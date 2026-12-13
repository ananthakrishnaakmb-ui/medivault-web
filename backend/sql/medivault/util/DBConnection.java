package com.medivault.util;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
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
     * if the database or tables do not exist yet.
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
                System.out.println("[DBConnection] Tables already exist in '" + DB_NAME + "'.");
            }

        } catch (SQLException e) {
            System.err.println("[DBConnection] Error during DB initialization: " + e.getMessage());
        }
    }
}
