import com.sun.net.httpserver.*;
import java.io.*;
import java.sql.*;

public class FeeHandler implements HttpHandler {
    @Override
    public void handle(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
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
                ResultSet rs = conn.createStatement().executeQuery("SELECT * FROM fees");
                StringBuilder sb = new StringBuilder("[");
                while (rs.next()) {
                    sb.append("{")
                      .append("\"id\":").append(rs.getInt("id")).append(",")
                      .append("\"usn\":\"").append(rs.getString("usn")).append("\",")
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

            } else if ("POST".equals(method)) {
                String body        = new String(exchange.getRequestBody().readAllBytes());
                String usn         = body.split("\"usn\":\"")[1].split("\"")[0];
                String totalAmt    = body.split("\"total_amount\":")[1].split("[,}]")[0].trim();
                String paidAmt     = body.split("\"paid_amount\":")[1].split("[,}]")[0].trim();
                String dueAmt      = body.split("\"due_amount\":")[1].split("[,}]")[0].trim();
                String status      = body.split("\"status\":\"")[1].split("\"")[0];
                String dueDate     = body.split("\"due_date\":\"")[1].split("\"")[0];

                PreparedStatement check = conn.prepareStatement("SELECT id FROM fees WHERE usn=?");
                check.setString(1, usn);
                if (check.executeQuery().next()) {
                    response = "{\"success\":false,\"message\":\"Fee record already exists. Use Edit instead.\"}";
                    statusCode = 409;
                } else {
                    PreparedStatement ps = conn.prepareStatement(
                        "INSERT INTO fees (usn, amount, total_amount, paid_amount, due_amount, status, due_date) VALUES (?,?,?,?,?,?,?)"
                    );
                    ps.setString(1, usn);
                    ps.setDouble(2, Double.parseDouble(totalAmt));
                    ps.setDouble(3, Double.parseDouble(totalAmt));
                    ps.setDouble(4, Double.parseDouble(paidAmt));
                    ps.setDouble(5, Double.parseDouble(dueAmt));
                    ps.setString(6, status);
                    ps.setString(7, dueDate);
                    ps.executeUpdate();
                    response = "{\"success\":true,\"message\":\"Fee added successfully\"}";
                }

            } else if ("PUT".equals(method)) {
                String body     = new String(exchange.getRequestBody().readAllBytes());
                String usn      = body.split("\"usn\":\"")[1].split("\"")[0];
                String totalAmt = body.split("\"total_amount\":")[1].split("[,}]")[0].trim();
                String paidAmt  = body.split("\"paid_amount\":")[1].split("[,}]")[0].trim();
                String dueAmt   = body.split("\"due_amount\":")[1].split("[,}]")[0].trim();
                String status   = body.split("\"status\":\"")[1].split("\"")[0];
                String dueDate  = body.split("\"due_date\":\"")[1].split("\"")[0];

                PreparedStatement ps = conn.prepareStatement(
                    "UPDATE fees SET amount=?, total_amount=?, paid_amount=?, due_amount=?, status=?, due_date=? WHERE usn=?"
                );
                ps.setDouble(1, Double.parseDouble(totalAmt));
                ps.setDouble(2, Double.parseDouble(totalAmt));
                ps.setDouble(3, Double.parseDouble(paidAmt));
                ps.setDouble(4, Double.parseDouble(dueAmt));
                ps.setString(5, status);
                ps.setString(6, dueDate);
                ps.setString(7, usn);
                ps.executeUpdate();
                response = "{\"success\":true,\"message\":\"Fee updated successfully\"}";

            } else if ("DELETE".equals(method)) {
                String usn = uriQuery.split("usn=")[1];
                PreparedStatement ps = conn.prepareStatement("DELETE FROM fees WHERE usn=?");
                ps.setString(1, usn);
                ps.executeUpdate();
                response = "{\"success\":true,\"message\":\"Fee deleted\"}";
            }

            conn.close();
        } catch (Exception e) {
            response = "{\"success\":false,\"message\":\"" + e.getMessage() + "\"}";
            statusCode = 500;
        }

        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.sendResponseHeaders(statusCode, response.getBytes().length);
        OutputStream os = exchange.getResponseBody();
        os.write(response.getBytes());
        os.close();
    }
}