# Smart Fee Management System

A web-based fee management system for educational institutions, with a Java backend (using `com.sun.net.httpserver`) and a MySQL database, plus a plain HTML/CSS/JS frontend for students and admins.

## Features

- Student login and registration
- Admin dashboard for managing student records
- Fee tracking and management
- Fee-related request handling
- Student dashboard to view fee status

## Tech Stack

- **Backend:** Java (`com.sun.net.httpserver.HttpServer`), JDBC (MySQL Connector/J)
- **Database:** MySQL
- **Frontend:** HTML, CSS, JavaScript (vanilla)

## Project Structure

```
bgscet/
├── backend/
│   ├── lib/
│   │   └── mysql-connector.jar     # MySQL JDBC driver
│   └── src/
│       ├── DBConnection.java       # Database connection logic
│       ├── LoginHandler.java       # Login API
│       ├── RegisterHandler.java    # Registration API
│       ├── FeeHandler.java         # Fee management API
│       ├── StudentHandler.java     # Student data API
│       ├── RequestHandler.java     # Fee request API
│       └── MainServer.java         # Entry point / HTTP server setup
└── frontend/
    ├── index.html
    ├── dashboard.html
    ├── admin-dashboard.html
    ├── student-dashboard.html
    ├── fees.html
    ├── css/
    │   └── style.css
    └── js/
        ├── login.js
        ├── admin.js
        ├── fees.js
        ├── student.js
        └── theme.js
```

## Setup & Running Locally

### 1. Database

Create a MySQL database named `smart_fee_db` and set up the required tables (add your schema/SQL file here if you have one).

### 2. Configure Database Credentials

The app reads DB credentials from environment variables (falls back to `root` / `root123` for local dev):

```bash
# Windows PowerShell
$env:DB_URL="jdbc:mysql://localhost:3306/smart_fee_db"
$env:DB_USER="root"
$env:DB_PASSWORD="yourpassword"

# Linux/Mac
export DB_URL="jdbc:mysql://localhost:3306/smart_fee_db"
export DB_USER="root"
export DB_PASSWORD="yourpassword"
```

### 3. Compile & Run Backend

```bash
cd backend
javac -cp lib/mysql-connector.jar -d out src/*.java
java -cp "out;lib/mysql-connector.jar" MainServer      # Windows
java -cp "out:lib/mysql-connector.jar" MainServer      # Linux/Mac
```

Server runs at `http://localhost:8080`.

### 4. Frontend

Open `frontend/index.html` in your browser (or serve the `frontend/` folder with a local static server).

## API Endpoints

| Endpoint         | Handler           |
|-------------------|-------------------|
| `/api/login`      | LoginHandler      |
| `/api/register`   | RegisterHandler   |
| `/api/fees`        | FeeHandler        |
| `/api/students`    | StudentHandler    |
| `/api/requests`    | RequestHandler    |

## License

This project is open source and available under the MIT License.

##Updating the readme file
