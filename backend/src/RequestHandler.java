import com.sun.net.httpserver.*;
import java.io.*;
import java.sql.*;

public class RequestHandler implements HttpHandler {
    @Override
    public void handle(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

        if ("OPTIONS".equals(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        String method   = exchange.getRequestMethod();
        String uriQuery = exchange.getRequestURI().getQuery();
        String response = "";
        int statusCode  = 200;

        try {
            Connection conn = DBConnection.getConnection();

            if ("GET".equals(method)) {
                if (uriQuery != null && uriQuery.contains("usn=")) {
                    String usn = uriQuery.split("usn=")[1];
                    PreparedStatement ps = conn.prepareStatement(
                        "SELECT m.admin_reply, m.created_at, m.is_read, r.message " +
                        "FROM messages m JOIN requests r ON m.request_id = r.id " +
                        "WHERE m.student_usn = ? ORDER BY m.created_at DESC"
                    );
                    ps.setString(1, usn);
                    ResultSet rs = ps.executeQuery();
                    StringBuilder sb = new StringBuilder("[");
                    while (rs.next()) {
                        sb.append("{")
                          .append("\"reply\":\"").append(rs.getString("admin_reply")).append("\",")
                          .append("\"original\":\"").append(rs.getString("message")).append("\",")
                          .append("\"is_read\":").append(rs.getInt("is_read")).append(",")
                          .append("\"date\":\"").append(rs.getString("created_at")).append("\"")
                          .append("},");
                    }
                    if (sb.length() > 1) sb.deleteCharAt(sb.length() - 1);
                    sb.append("]");
                    response = sb.toString();

                    PreparedStatement markRead = conn.prepareStatement(
                        "UPDATE messages SET is_read = 1 WHERE student_usn = ?"
                    );
                    markRead.setString(1, usn);
                    markRead.executeUpdate();

                } else {
                    ResultSet rs = conn.createStatement().executeQuery(
                        "SELECT r.id, r.student_usn, r.student_name, r.message, " +
                        "r.status, r.created_at FROM requests r ORDER BY r.created_at DESC"
                    );
                    StringBuilder sb = new StringBuilder("[");
                    while (rs.next()) {
                        sb.append("{")
                          .append("\"id\":").append(rs.getInt("id")).append(",")
                          .append("\"usn\":\"").append(rs.getString("student_usn")).append("\",")
                          .append("\"name\":\"").append(rs.getString("student_name")).append("\",")
                          .append("\"message\":\"").append(rs.getString("message")).append("\",")
                          .append("\"status\":\"").append(rs.getString("status")).append("\",")
                          .append("\"date\":\"").append(rs.getString("created_at")).append("\"")
                          .append("},");
                    }
                    if (sb.length() > 1) sb.deleteCharAt(sb.length() - 1);
                    sb.append("]");
                    response = sb.toString();
                }

            } else if ("POST".equals(method)) {
                String body = new String(exchange.getRequestBody().readAllBytes());

                if (body.contains("\"admin_reply\"")) {
                    String reply = body.split("\"admin_reply\":\"")[1].split("\"")[0];
                    String usn   = body.split("\"usn\":\"")[1].split("\"")[0];
                    String reqId = body.split("\"request_id\":")[1].split("[,}]")[0].trim();

                    PreparedStatement ps = conn.prepareStatement(
                        "INSERT INTO messages (student_usn, admin_reply, request_id) VALUES (?, ?, ?)"
                    );
                    ps.setString(1, usn);
                    ps.setString(2, reply);
                    ps.setInt(3, Integer.parseInt(reqId));
                    ps.executeUpdate();

                    PreparedStatement upd = conn.prepareStatement(
                        "UPDATE requests SET status = 'resolved' WHERE id = ?"
                    );
                    upd.setInt(1, Integer.parseInt(reqId));
                    upd.executeUpdate();

                    response = "{\"success\":true,\"message\":\"Reply sent!\"}";

                } else {
                    String usn  = body.split("\"usn\":\"")[1].split("\"")[0];
                    String name = body.split("\"name\":\"")[1].split("\"")[0];
                    String msg  = body.split("\"message\":\"")[1].split("\"")[0];

                    PreparedStatement ps = conn.prepareStatement(
                        "INSERT INTO requests (student_usn, student_name, message) VALUES (?, ?, ?)"
                    );
                    ps.setString(1, usn);
                    ps.setString(2, name);
                    ps.setString(3, msg);
                    ps.executeUpdate();

                    response = "{\"success\":true,\"message\":\"Request sent to admin!\"}";
                }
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