import com.sun.net.httpserver.*;
import java.io.*;
import java.sql.*;

public class StudentHandler implements HttpHandler {
    @Override
    public void handle(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

        if ("OPTIONS".equals(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        String query = exchange.getRequestURI().getQuery();
        String response;
        int statusCode = 200;

        try {
            Connection conn = DBConnection.getConnection();

            if (query != null && query.contains("usn=")) {
                String usn = query.split("usn=")[1].split("&")[0];
                PreparedStatement ps = conn.prepareStatement(
                    "SELECT s.usn, s.name, s.branch, s.sem, " +
                    "f.amount, f.total_amount, f.paid_amount, f.due_amount, " +
                    "f.status, f.due_date, f.id as fee_id " +
                    "FROM students s LEFT JOIN fees f ON s.usn = f.usn " +
                    "WHERE s.usn = ?"
                );
                ps.setString(1, usn);
                ResultSet rs = ps.executeQuery();
                if (rs.next()) {
                    response = "{" +
                        "\"usn\":\"" + rs.getString("usn") + "\"," +
                        "\"name\":\"" + rs.getString("name") + "\"," +
                        "\"branch\":\"" + rs.getString("branch") + "\"," +
                        "\"sem\":" + rs.getInt("sem") + "," +
                        "\"amount\":" + rs.getDouble("amount") + "," +
                        "\"total_amount\":" + rs.getDouble("total_amount") + "," +
                        "\"paid_amount\":" + rs.getDouble("paid_amount") + "," +
                        "\"due_amount\":" + rs.getDouble("due_amount") + "," +
                        "\"status\":\"" + rs.getString("status") + "\"," +
                        "\"due_date\":\"" + rs.getString("due_date") + "\"," +
                        "\"fee_id\":" + rs.getInt("fee_id") +
                    "}";
                } else {
                    response = "{\"success\":false,\"message\":\"Student not found\"}";
                    statusCode = 404;
                }

            } else {
                ResultSet rs = conn.createStatement().executeQuery(
                    "SELECT s.usn, s.name, s.branch, s.sem, " +
                    "f.amount, f.total_amount, f.paid_amount, f.due_amount, " +
                    "f.status, f.due_date " +
                    "FROM students s LEFT JOIN fees f ON s.usn = f.usn"
                );
                StringBuilder sb = new StringBuilder("[");
                while (rs.next()) {
                    sb.append("{")
                      .append("\"usn\":\"").append(rs.getString("usn")).append("\",")
                      .append("\"name\":\"").append(rs.getString("name")).append("\",")
                      .append("\"branch\":\"").append(rs.getString("branch")).append("\",")
                      .append("\"sem\":").append(rs.getInt("sem")).append(",")
                      .append("\"amount\":").append(rs.getDouble("amount")).append(",")
                      .append("\"total_amount\":").append(rs.getDouble("total_amount")).append(",")
                      .append("\"paid_amount\":").append(rs.getDouble("paid_amount")).append(",")
                      .append("\"due_amount\":").append(rs.getDouble("due_amount")).append(",")
                      .append("\"status\":\"").append(rs.getString("status")).append("\",")
                      .append("\"due_date\":\"").append(rs.getString("due_date")).append("\"")
                      .append("},");
                }
                if (sb.length() > 1) sb.deleteCharAt(sb.length() - 1);
                sb.append("]");
                response = sb.toString();
            }

            conn.close();
        } catch (Exception e) {
            response = "{\"success\":false,\"message\":\"" + e.getMessage() + "\"}";
            statusCode = 500;
        }

        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.sendResponseHeaders(statusCode, response.getBytes().length);
        exchange.getResponseBody().write(response.getBytes());
        exchange.getResponseBody().close();
    }
}