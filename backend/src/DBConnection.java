import java.sql.Connection;
import java.sql.DriverManager;

public class DBConnection {
    // Reads DB config from environment variables, with local-dev fallbacks.
    // Set these on your machine instead of hardcoding secrets:
    //   Windows (PowerShell): $env:DB_PASSWORD="yourpassword"
    //   Linux/Mac:            export DB_PASSWORD=yourpassword
    private static final String URL = System.getenv().getOrDefault(
            "DB_URL", "jdbc:mysql://localhost:3306/smart_fee_db");
    private static final String USER = System.getenv().getOrDefault("DB_USER", "root");
    private static final String PASSWORD = System.getenv().getOrDefault("DB_PASSWORD", "root123");

    public static Connection getConnection() throws Exception {
        Class.forName("com.mysql.cj.jdbc.Driver");
        return DriverManager.getConnection(URL, USER, PASSWORD);
    }
}
