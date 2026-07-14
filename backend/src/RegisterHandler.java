import com.sun.net.httpserver.*;
import java.io.*;
import java.sql.*;

public class RegisterHandler implements HttpHandler {
    @Override
    public void handle(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

        if ("OPTIONS".equals(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        String body = new String(exchange.getRequestBody().readAllBytes());
        String response;
        int statusCode;

        try {
            String username = extract(body, "username");
            String password = extract(body, "password");
            String usn      = extract(body, "usn");
            String name     = extract(body, "name");
            String branch   = extract(body, "branch");
            String sem      = extractNum(body, "sem");

            Connection conn = DBConnection.getConnection();

            PreparedStatement check = conn.prepareStatement(
                "SELECT id FROM students WHERE usn = ?"
            );
            check.setString(1, usn);
            if (check.executeQuery().next()) {
                response = "{\"success\":false,\"message\":\"USN already registered!\"}";
                statusCode = 409;
                conn.close();
                sendResponse(exchange, statusCode, response);
                return;
            }

            PreparedStatement ps1 = conn.prepareStatement(
                "INSERT INTO users (username, password, role) VALUES (?, ?, 'student')",
                Statement.RETURN_GENERATED_KEYS
            );
            ps1.setString(1, username);
            ps1.setString(2, password);
            ps1.executeUpdate();
            ResultSet keys = ps1.getGeneratedKeys();
            int userId = keys.next() ? keys.getInt(1) : -1;

            PreparedStatement ps2 = conn.prepareStatement(
                "INSERT INTO students (usn, name, branch, sem, user_id) VALUES (?, ?, ?, ?, ?)"
            );
            ps2.setString(1, usn);
            ps2.setString(2, name);
            ps2.setString(3, branch);
            ps2.setInt(4, Integer.parseInt(sem));
            ps2.setInt(5, userId);
            ps2.executeUpdate();

            conn.close();
            response = "{\"success\":true,\"message\":\"Registration successful!\"}";
            statusCode = 200;

        } catch (Exception e) {
            response = "{\"success\":false,\"message\":\"Error: " + e.getMessage() + "\"}";
            statusCode = 500;
        }

        sendResponse(exchange, statusCode, response);
    }

    private String extract(String body, String key) {
        return body.split("\"" + key + "\":\"")[1].split("\"")[0];
    }

    private String extractNum(String body, String key) {
        return body.split("\"" + key + "\":")[1].split("[,}]")[0].trim();
    }

    private void sendResponse(HttpExchange exchange, int code, String body) throws IOException {
        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.sendResponseHeaders(code, body.getBytes().length);
        exchange.getResponseBody().write(body.getBytes());
        exchange.getResponseBody().close();
    }
}
