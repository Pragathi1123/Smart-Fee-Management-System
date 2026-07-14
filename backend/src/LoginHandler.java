import com.sun.net.httpserver.*;
import java.io.*;
import java.sql.*;

public class LoginHandler implements HttpHandler {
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
        String username = body.split("\"username\":\"")[1].split("\"")[0];
        String password = body.split("\"password\":\"")[1].split("\"")[0];

        String response;
        int statusCode;

        try {
            Connection conn = DBConnection.getConnection();
            PreparedStatement ps = conn.prepareStatement(
                "SELECT * FROM users WHERE username=? AND password=?"
            );
            ps.setString(1, username);
            ps.setString(2, password);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                String role = rs.getString("role");
                int userId  = rs.getInt("id");
                String usn  = "";
                String name = "";

                // If student, get their USN and name
                if ("student".equals(role)) {
                    PreparedStatement ps2 = conn.prepareStatement(
                        "SELECT usn, name FROM students WHERE user_id = ?"
                    );
                    ps2.setInt(1, userId);
                    ResultSet rs2 = ps2.executeQuery();
                    if (rs2.next()) {
                        usn  = rs2.getString("usn");
                        name = rs2.getString("name");
                    }
                }

                response = "{\"success\":true,\"role\":\"" + role + "\"," +
                           "\"usn\":\"" + usn + "\",\"name\":\"" + name + "\"}";
                statusCode = 200;
            } else {
                response = "{\"success\":false,\"message\":\"Invalid username or password\"}";
                statusCode = 401;
            }
            conn.close();
        } catch (Exception e) {
            response = "{\"success\":false,\"message\":\"Server error: " + e.getMessage() + "\"}";
            statusCode = 500;
        }

        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.sendResponseHeaders(statusCode, response.getBytes().length);
        OutputStream os = exchange.getResponseBody();
        os.write(response.getBytes());
        os.close();
    }
}