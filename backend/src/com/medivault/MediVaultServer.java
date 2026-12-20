package com.medivault;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.medivault.dao.*;
import com.medivault.model.*;
import com.medivault.util.DBConnection;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.*;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.sql.SQLException;
import java.util.*;

public class MediVaultServer {

    private static final int PORT = 8080;
    private static final Gson gson = new Gson();

    private static final UserDAO userDAO = new UserDAO();
    private static final PatientDAO patientDAO = new PatientDAO();
    private static final DoctorDAO doctorDAO = new DoctorDAO();
    private static final HospitalDAO hospitalDAO = new HospitalDAO();
    private static final MedicalRecordDAO recordDAO = new MedicalRecordDAO();
    private static final ConsentDAO consentDAO = new ConsentDAO();
    private static final AppointmentDAO appointmentDAO = new AppointmentDAO();
    private static final AuditLogDAO auditDAO = new AuditLogDAO();

    private static File webRoot;

    public static void main(String[] args) throws IOException {
        System.out.println("=================================================");
        System.out.println("     MediVault Java Backend Server (Java 26)     ");
        System.out.println("=================================================");

        // Detect project root directory for serving static web files
        File currentDir = new File(".").getAbsoluteFile();
        if (new File(currentDir, "index.html").exists()) {
            webRoot = currentDir;
        } else if (new File(currentDir, "medivault-web/index.html").exists()) {
            webRoot = new File(currentDir, "medivault-web");
        } else if (currentDir.getParentFile() != null && new File(currentDir.getParentFile(), "index.html").exists()) {
            webRoot = currentDir.getParentFile();
        } else {
            webRoot = new File("c:/Users/Ananthakrishna M B/OneDrive/Desktop/medivault-web");
        }
        System.out.println("[Server] Web root directory: " + webRoot.getAbsolutePath());

        // Auto-initialize MySQL database 'medivault_web' if needed
        System.out.println("[Server] Verifying dedicated database 'medivault_web'...");
        DBConnection.ensureDatabaseInitialized("backend/sql/schema.sql");

        // Start Java HTTP Server
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        // API Endpoints
        server.createContext("/api/status", new StatusHandler());
        server.createContext("/api/auth/login", new LoginHandler());
        server.createContext("/api/auth/register", new RegisterHandler());
        server.createContext("/api/hospitals", new HospitalsHandler());
        server.createContext("/api/doctors", new DoctorsHandler());
        server.createContext("/api/patients", new PatientsHandler());
        server.createContext("/api/admin/doctors", new AdminDoctorsHandler());
        server.createContext("/api/consent/generate", new ConsentGenerateHandler());
        server.createContext("/api/consent/active", new ConsentActiveHandler());
        server.createContext("/api/doctor/verify-pin", new DoctorVerifyPinHandler());
        server.createContext("/api/records", new RecordsHandler());
        server.createContext("/api/appointments", new AppointmentsHandler());
        server.createContext("/api/audit", new AuditHandler());

        // Static Web Files Handler (Serves HTML, CSS, JS)
        server.createContext("/", new StaticFileHandler());

        server.setExecutor(java.util.concurrent.Executors.newCachedThreadPool());
        server.start();

        System.out.println("=================================================");
        System.out.println("Server running successfully at: http://localhost:" + PORT);
        System.out.println("API Status: http://localhost:" + PORT + "/api/status");
        System.out.println("Web Portal: http://localhost:" + PORT + "/index.html");
        System.out.println("Database: MySQL -> medivault_web (Dedicated)");
        System.out.println("=================================================");
    }

    // =========================================================================
    // HTTP Helpers (CORS, Request/Response Utilities)
    // =========================================================================

    private static void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept, Access-Control-Request-Private-Network");
        exchange.getResponseHeaders().set("Access-Control-Allow-Private-Network", "true");
    }

    private static boolean handlePreflight(HttpExchange exchange) throws IOException {
        addCorsHeaders(exchange);
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            exchange.close();
            return true;
        }
        return false;
    }

    private static void sendJsonResponse(HttpExchange exchange, int statusCode, Object data) throws IOException {
        addCorsHeaders(exchange);
        byte[] bytes = gson.toJson(data).getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(statusCode, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static void sendError(HttpExchange exchange, int statusCode, String message) throws IOException {
        Map<String, Object> err = new HashMap<>();
        err.put("error", message);
        sendJsonResponse(exchange, statusCode, err);
    }

    private static JsonObject parseJsonBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody();
             InputStreamReader reader = new InputStreamReader(is, StandardCharsets.UTF_8)) {
            JsonElement el = JsonParser.parseReader(reader);
            if (el != null && el.isJsonObject()) {
                return el.getAsJsonObject();
            }
            return new JsonObject();
        }
    }

    private static Map<String, String> parseQueryParams(String query) {
        Map<String, String> params = new HashMap<>();
        if (query == null || query.isBlank()) return params;
        for (String pair : query.split("&")) {
            int idx = pair.indexOf("=");
            try {
                if (idx > 0) {
                    params.put(URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8),
                               URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8));
                } else if (idx != 0) {
                    params.put(URLDecoder.decode(pair, StandardCharsets.UTF_8), "");
                }
            } catch (Exception ignored) {}
        }
        return params;
    }

    // =========================================================================
    // API Handlers
    // =========================================================================

    /** /api/status - Health check */
    static class StatusHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            Map<String, Object> res = new HashMap<>();
            res.put("status", "ONLINE");
            res.put("database", DBConnection.DB_NAME);
            res.put("runtime", "Java " + System.getProperty("java.version"));
            res.put("timestamp", new Date().toString());
            sendJsonResponse(exchange, 200, res);
        }
    }

    /** /api/auth/login - User Login */
    static class LoginHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendError(exchange, 405, "Method Not Allowed");
                return;
            }

            try {
                JsonObject body = parseJsonBody(exchange);
                String email = body.has("email") ? body.get("email").getAsString().trim() : "";
                String password = body.has("password") ? body.get("password").getAsString().trim() : "";

                if (email.isEmpty() || password.isEmpty()) {
                    sendError(exchange, 400, "Email and password are required.");
                    return;
                }

                User user = userDAO.login(email, password);
                if (user == null) {
                    sendError(exchange, 401, "Invalid email or password.");
                    return;
                }

                Map<String, Object> userMap = new HashMap<>();
                userMap.put("id", user.getUserId());
                userMap.put("name", user.getName());
                userMap.put("email", user.getEmail());
                userMap.put("role", user.getRole());
                userMap.put("status", "APPROVED");

                if (user instanceof Patient p) {
                    userMap.put("patientCardId", p.getPatientCardId());
                    userMap.put("dob", p.getDob());
                    userMap.put("bloodGroup", p.getBloodGroup());
                    userMap.put("allergies", p.getAllergies());
                } else if (user instanceof Doctor d) {
                    userMap.put("hospitalId", d.getHospitalId());
                    userMap.put("hospitalName", d.getHospitalName());
                    userMap.put("department", d.getDepartment());
                    userMap.put("specialization", d.getSpecialization());
                    userMap.put("licenseNo", d.getLicenseNo());
                }

                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("user", userMap);
                sendJsonResponse(exchange, 200, response);

            } catch (SQLException e) {
                sendError(exchange, 403, e.getMessage());
            } catch (Exception e) {
                sendError(exchange, 500, "Internal server error: " + e.getMessage());
            }
        }
    }

    /** /api/auth/register - User Registration */
    static class RegisterHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendError(exchange, 405, "Method Not Allowed");
                return;
            }

            try {
                JsonObject b = parseJsonBody(exchange);
                String role = b.has("role") ? b.get("role").getAsString().toUpperCase().trim() : "";
                String name = b.has("name") ? b.get("name").getAsString().trim() : "";
                String email = b.has("email") ? b.get("email").getAsString().trim() : "";
                String password = b.has("password") ? b.get("password").getAsString().trim() : "";

                if (name.isEmpty() || email.isEmpty() || password.isEmpty() || role.isEmpty()) {
                    sendError(exchange, 400, "Required fields missing.");
                    return;
                }

                if (userDAO.emailExists(email)) {
                    sendError(exchange, 400, "Email is already registered.");
                    return;
                }

                if ("PATIENT".equals(role)) {
                    String cardId = b.has("patientCardId") ? b.get("patientCardId").getAsString().trim() : "";
                    String dob = b.has("dob") ? b.get("dob").getAsString().trim() : null;
                    String bloodGroup = b.has("bloodGroup") ? b.get("bloodGroup").getAsString().trim() : "";
                    String allergies = b.has("allergies") ? b.get("allergies").getAsString().trim() : "";

                    if (!cardId.matches("^[A-Za-z]{2}\\d{6}$")) {
                        sendError(exchange, 400, "Patient ID must be 2 letters followed by 6 digits (e.g. PA123456).");
                        return;
                    }

                    int userId = patientDAO.register(name, email, password, cardId.toUpperCase(), dob, bloodGroup, allergies);
                    Map<String, Object> res = new HashMap<>();
                    res.put("success", true);
                    res.put("userId", userId);
                    res.put("message", "Registration successful! You may log in immediately.");
                    sendJsonResponse(exchange, 201, res);

                } else if ("DOCTOR".equals(role)) {
                    int hospitalId = b.has("hospitalId") && !b.get("hospitalId").isJsonNull() ? b.get("hospitalId").getAsInt() : 1;
                    String dept = b.has("department") ? b.get("department").getAsString().trim() : "Physician";
                    String spec = b.has("specialization") ? b.get("specialization").getAsString().trim() : dept;
                    String license = b.has("licenseNo") ? b.get("licenseNo").getAsString().trim() : "";

                    int userId = doctorDAO.register(name, email, password, hospitalId, dept, spec, license);
                    Map<String, Object> res = new HashMap<>();
                    res.put("success", true);
                    res.put("userId", userId);
                    res.put("message", "Registration submitted! Your doctor account is pending administrator approval.");
                    sendJsonResponse(exchange, 201, res);

                } else {
                    sendError(exchange, 400, "Invalid role specified.");
                }

            } catch (SQLException e) {
                sendError(exchange, 400, "Database error: " + e.getMessage());
            } catch (Exception e) {
                sendError(exchange, 500, e.getMessage());
            }
        }
    }

    /** /api/hospitals - List/search partner hospitals with their 5 departments */
    static class HospitalsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            try {
                Map<String, String> query = parseQueryParams(exchange.getRequestURI().getQuery());
                String q = query.getOrDefault("q", "");
                List<Hospital> hospitals = hospitalDAO.search(q);
                sendJsonResponse(exchange, 200, hospitals);
            } catch (SQLException e) {
                sendError(exchange, 500, e.getMessage());
            }
        }
    }

    /** /api/doctors - List approved doctors (optionally filtered by hospitalId & department) */
    static class DoctorsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            try {
                Map<String, String> query = parseQueryParams(exchange.getRequestURI().getQuery());
                Integer hospitalId = null;
                if (query.containsKey("hospitalId") && !query.get("hospitalId").isBlank()) {
                    hospitalId = Integer.parseInt(query.get("hospitalId"));
                }
                String department = query.getOrDefault("department", "");

                List<Doctor> doctors = (hospitalId != null || !department.isBlank())
                    ? doctorDAO.findByHospitalAndDepartment(hospitalId, department)
                    : doctorDAO.findAll();

                List<Map<String, Object>> list = new ArrayList<>();
                for (Doctor d : doctors) {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", d.getUserId());
                    m.put("name", d.getName());
                    m.put("hospitalId", d.getHospitalId());
                    m.put("hospitalName", d.getHospitalName());
                    m.put("department", d.getDepartment());
                    m.put("specialization", d.getSpecialization());
                    m.put("licenseNo", d.getLicenseNo());
                    list.add(m);
                }
                sendJsonResponse(exchange, 200, list);
            } catch (SQLException e) {
                sendError(exchange, 500, e.getMessage());
            }
        }
    }

    /** /api/patients - List registered patients for doctor walk-in search & admin directory */
    static class PatientsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            try {
                List<Patient> patients = patientDAO.findAll();
                List<Map<String, Object>> list = new ArrayList<>();
                for (Patient p : patients) {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", p.getUserId());
                    m.put("name", p.getName());
                    m.put("email", p.getEmail());
                    m.put("patientCardId", p.getPatientCardId());
                    m.put("dob", p.getDob());
                    m.put("bloodGroup", p.getBloodGroup());
                    m.put("allergies", p.getAllergies());
                    list.add(m);
                }
                sendJsonResponse(exchange, 200, list);
            } catch (SQLException e) {
                sendError(exchange, 500, e.getMessage());
            }
        }
    }

    /** /api/admin/doctors - Admin listing & status change */
    static class AdminDoctorsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;

            if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                try {
                    List<DoctorDAO.DoctorInfo> docs = doctorDAO.findAllForAdmin();
                    sendJsonResponse(exchange, 200, docs);
                } catch (SQLException e) {
                    sendError(exchange, 500, e.getMessage());
                }
            } else if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                try {
                    JsonObject b = parseJsonBody(exchange);
                    int doctorId = b.get("doctorId").getAsInt();
                    String action = b.get("action").getAsString(); // "APPROVE" or "DECLINE"

                    if ("APPROVE".equalsIgnoreCase(action)) {
                        doctorDAO.approveDoctor(doctorId);
                    } else {
                        doctorDAO.declineDoctor(doctorId);
                    }

                    Map<String, Object> res = new HashMap<>();
                    res.put("success", true);
                    sendJsonResponse(exchange, 200, res);
                } catch (Exception e) {
                    sendError(exchange, 400, e.getMessage());
                }
            }
        }
    }

    /** /api/consent/generate - Generate 15-minute PIN */
    static class ConsentGenerateHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendError(exchange, 405, "Method Not Allowed");
                return;
            }

            try {
                JsonObject b = parseJsonBody(exchange);
                int patientId = b.get("patientId").getAsInt();
                ConsentDAO.PinInfo info = consentDAO.generatePin(patientId);

                Map<String, Object> res = new HashMap<>();
                res.put("success", true);
                res.put("pin", info.pin);
                res.put("expiresAt", info.expiresAt);
                res.put("remainingSeconds", info.remainingSeconds);
                sendJsonResponse(exchange, 200, res);
            } catch (Exception e) {
                sendError(exchange, 400, e.getMessage());
            }
        }
    }

    /** /api/consent/active - Get current active PIN for patient */
    static class ConsentActiveHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            try {
                Map<String, String> query = parseQueryParams(exchange.getRequestURI().getQuery());
                if (!query.containsKey("patientId")) {
                    sendError(exchange, 400, "Missing patientId");
                    return;
                }
                int patientId = Integer.parseInt(query.get("patientId"));
                ConsentDAO.PinInfo info = consentDAO.getValidPinInfo(patientId);

                Map<String, Object> res = new HashMap<>();
                if (info != null) {
                    res.put("hasActivePin", true);
                    res.put("pin", info.pin);
                    res.put("expiresAt", info.expiresAt);
                    res.put("remainingSeconds", info.remainingSeconds);
                } else {
                    res.put("hasActivePin", false);
                }
                sendJsonResponse(exchange, 200, res);
            } catch (Exception e) {
                sendError(exchange, 400, e.getMessage());
            }
        }
    }

    /** /api/doctor/verify-pin - Doctor decrypts history using Patient ID + 6-digit PIN */
    static class DoctorVerifyPinHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendError(exchange, 405, "Method Not Allowed");
                return;
            }

            try {
                JsonObject b = parseJsonBody(exchange);
                int doctorId = b.get("doctorId").getAsInt();
                String cardId = b.get("patientCardId").getAsString().trim().toUpperCase();
                String pin = b.get("pin").getAsString().trim();

                Patient patient = patientDAO.findByCardId(cardId);
                if (patient == null) {
                    sendError(exchange, 404, "No patient found with ID " + cardId);
                    return;
                }

                boolean valid = consentDAO.validatePin(patient.getUserId(), pin);
                if (!valid) {
                    // Log failed attempt in security audit ledger
                    auditDAO.logAccess(patient.getUserId(), doctorId, "VIEW_HISTORY", "FAILED_INVALID_PIN");
                    sendError(exchange, 403, "Access Denied: Invalid or expired 15-minute PIN.");
                    return;
                }

                // Log success in audit ledger
                auditDAO.logAccess(patient.getUserId(), doctorId, "VIEW_HISTORY", "SUCCESS");

                // Retrieve patient records
                List<MedicalRecordDAO.RecordDTO> records = recordDAO.findByPatient(patient.getUserId());

                Map<String, Object> pMap = new HashMap<>();
                pMap.put("id", patient.getUserId());
                pMap.put("name", patient.getName());
                pMap.put("patientCardId", patient.getPatientCardId());
                pMap.put("dob", patient.getDob());
                pMap.put("bloodGroup", patient.getBloodGroup());
                pMap.put("allergies", patient.getAllergies());

                Map<String, Object> res = new HashMap<>();
                res.put("success", true);
                res.put("patient", pMap);
                res.put("records", records);
                sendJsonResponse(exchange, 200, res);

            } catch (Exception e) {
                sendError(exchange, 400, e.getMessage());
            }
        }
    }

    /** /api/records - Medical records query & submission */
    static class RecordsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;

            if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                try {
                    Map<String, String> query = parseQueryParams(exchange.getRequestURI().getQuery());
                    if (!query.containsKey("patientId")) {
                        sendError(exchange, 400, "Missing patientId");
                        return;
                    }
                    int patientId = Integer.parseInt(query.get("patientId"));
                    List<MedicalRecordDAO.RecordDTO> records = recordDAO.findByPatient(patientId);
                    sendJsonResponse(exchange, 200, records);
                } catch (Exception e) {
                    sendError(exchange, 400, e.getMessage());
                }
            } else if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                try {
                    JsonObject b = parseJsonBody(exchange);
                    int patientId = b.get("patientId").getAsInt();
                    int doctorId = b.get("doctorId").getAsInt();
                    String visitDate = b.get("visitDate").getAsString();
                    String diagnosis = b.get("diagnosis").getAsString();
                    String notes = b.has("notes") ? b.get("notes").getAsString() : "";
                    String instructions = b.has("instructions") ? b.get("instructions").getAsString() : "";

                    List<MedicalRecordDAO.MedicineDTO> medicines = new ArrayList<>();
                    if (b.has("medicines") && b.get("medicines").isJsonArray()) {
                        JsonArray arr = b.getAsJsonArray("medicines");
                        for (JsonElement el : arr) {
                            JsonObject mObj = el.getAsJsonObject();
                            medicines.add(new MedicalRecordDAO.MedicineDTO(
                                mObj.get("name").getAsString(),
                                mObj.has("dosage") ? mObj.get("dosage").getAsString() : "",
                                mObj.has("frequency") ? mObj.get("frequency").getAsString() : "",
                                mObj.has("duration") ? mObj.get("duration").getAsString() : ""
                            ));
                        }
                    }

                    int recordId = recordDAO.saveRecordWithPrescription(
                        patientId, doctorId, visitDate, diagnosis, notes, instructions, medicines
                    );

                    // Log in audit trail
                    auditDAO.logAccess(patientId, doctorId, "ADD_RECORD", "SUCCESS");

                    Map<String, Object> res = new HashMap<>();
                    res.put("success", true);
                    res.put("recordId", recordId);
                    sendJsonResponse(exchange, 201, res);

                } catch (Exception e) {
                    sendError(exchange, 400, e.getMessage());
                }
            }
        }
    }

    /** /api/appointments - Appointment scheduling & status */
    static class AppointmentsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;

            if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                try {
                    Map<String, String> q = parseQueryParams(exchange.getRequestURI().getQuery());
                    List<Appointment> list;
                    if (q.containsKey("patientId")) {
                        list = appointmentDAO.findByPatient(Integer.parseInt(q.get("patientId")));
                    } else if (q.containsKey("doctorId")) {
                        list = appointmentDAO.findByDoctor(Integer.parseInt(q.get("doctorId")));
                    } else {
                        list = Collections.emptyList();
                    }
                    sendJsonResponse(exchange, 200, list);
                } catch (Exception e) {
                    sendError(exchange, 400, e.getMessage());
                }
            } else if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                try {
                    JsonObject b = parseJsonBody(exchange);
                    if (b.has("appointmentId") && b.has("status")) {
                        // Status update
                        int apptId = b.get("appointmentId").getAsInt();
                        String status = b.get("status").getAsString();
                        appointmentDAO.updateStatus(apptId, status);
                        Map<String, Object> res = new HashMap<>();
                        res.put("success", true);
                        sendJsonResponse(exchange, 200, res);
                    } else {
                        // Create appointment
                        int patientId = b.get("patientId").getAsInt();
                        int doctorId = b.get("doctorId").getAsInt();
                        String date = b.get("date").getAsString().trim();
                        String timeSlot = b.get("timeSlot").getAsString();
                        String reason = b.has("reason") ? b.get("reason").getAsString() : "";

                        if (java.time.LocalDate.parse(date).isBefore(java.time.LocalDate.now())) {
                            sendError(exchange, 400, "Appointment date cannot be in the past.");
                            return;
                        }

                        int apptId = appointmentDAO.createAppointment(patientId, doctorId, date, timeSlot, reason);
                        Map<String, Object> res = new HashMap<>();
                        res.put("success", true);
                        res.put("appointmentId", apptId);
                        sendJsonResponse(exchange, 201, res);
                    }
                } catch (Exception e) {
                    sendError(exchange, 400, e.getMessage());
                }
            }
        }
    }

    /** /api/audit - Security audit ledger */
    static class AuditHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handlePreflight(exchange)) return;
            try {
                Map<String, String> q = parseQueryParams(exchange.getRequestURI().getQuery());
                List<AuditLog> list;
                if (q.containsKey("patientId")) {
                    list = auditDAO.findByPatient(Integer.parseInt(q.get("patientId")));
                } else {
                    list = auditDAO.findAll();
                }
                sendJsonResponse(exchange, 200, list);
            } catch (Exception e) {
                sendError(exchange, 500, e.getMessage());
            }
        }
    }

    // =========================================================================
    // Static Web File Server (index.html, css/, js/)
    // =========================================================================

    static class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String path = exchange.getRequestURI().getPath();
            if (path == null || path.equals("/") || path.isEmpty()) {
                path = "/index.html";
            }

            File file = new File(webRoot, path.substring(1));
            if (!file.exists() || file.isDirectory()) {
                sendError(exchange, 404, "File not found: " + path);
                return;
            }

            String contentType = getMimeType(file.getName());
            addCorsHeaders(exchange);
            exchange.getResponseHeaders().set("Content-Type", contentType);

            byte[] bytes = Files.readAllBytes(file.toPath());
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }

        private String getMimeType(String fileName) {
            String lower = fileName.toLowerCase();
            if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html; charset=UTF-8";
            if (lower.endsWith(".css")) return "text/css; charset=UTF-8";
            if (lower.endsWith(".js")) return "application/javascript; charset=UTF-8";
            if (lower.endsWith(".json")) return "application/json; charset=UTF-8";
            if (lower.endsWith(".png")) return "image/png";
            if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
            if (lower.endsWith(".svg")) return "image/svg+xml";
            if (lower.endsWith(".ico")) return "image/x-icon";
            return "application/octet-stream";
        }
    }
}
