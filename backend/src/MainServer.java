import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;

public class MainServer {
    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);

        server.createContext("/api/login",    new LoginHandler());
        server.createContext("/api/register", new RegisterHandler());
        server.createContext("/api/fees",     new FeeHandler());
        server.createContext("/api/students", new StudentHandler());
        server.createContext("/api/requests", new RequestHandler());

        server.start();
        System.out.println("Server running at http://localhost:8080");
    }
}