# Expense Tracker — Java + Spring Boot + MySQL

A beginner-friendly full-stack expense tracker that runs locally in VS Code.

## Features
- Add, view, edit and delete expenses
- Expense name, amount, category, date and optional notes
- Total spending, transaction count and current-month total
- Search by text and filter by category
- Responsive HTML/CSS/JavaScript frontend
- Java REST API, Spring Data JPA and MySQL database

## Requirements
1. JDK 17 or newer
2. MySQL Server (and optionally MySQL Workbench)
3. VS Code with the Extension Pack for Java (recommended)
4. Internet connection the first time Maven downloads dependencies

## Step 1 — Create/configure the database
Open MySQL Workbench or the MySQL command line and run:

```sql
CREATE DATABASE expense_tracker;
```

## Step 2 — Set your MySQL password
Open `src/main/resources/application.properties` and replace:

```properties
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

with your actual MySQL `root` password. If your MySQL username is not `root`, change `spring.datasource.username` too.

Do not upload your real database password to a public Git repository.

## Step 3 — Open the project in VS Code
1. Extract `expense_tracker.zip`.
2. In VS Code select **File → Open Folder**.
3. Choose the extracted `expense_tracker` folder (the folder containing `pom.xml`).
4. Allow Java/Maven extensions to finish loading.

## Step 4 — Run the application
Open a VS Code terminal (**Terminal → New Terminal**) in the project folder.

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

If the wrapper file is missing or not supported in your environment, use:

```powershell
mvn spring-boot:run
```

On macOS/Linux, if Maven wrapper scripts are present:

```bash
./mvnw spring-boot:run
```

The first run can take a few minutes while Maven downloads dependencies. Keep the terminal running.

## Step 5 — Open the website
Visit: http://localhost:8080

The frontend is served by Spring Boot, so you do not need to run a separate frontend server.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/expenses` | List expenses |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/{id}` | Update an expense |
| DELETE | `/api/expenses/{id}` | Delete an expense |

Example JSON for `POST /api/expenses`:

```json
{
  "title": "Groceries",
  "amount": 450.50,
  "category": "Food",
  "expenseDate": "2026-10-28",
  "notes": "Weekly shopping"
}
```

## Troubleshooting
- **Access denied for user**: verify the MySQL username and password in `application.properties`.
- **Unknown database**: run `CREATE DATABASE expense_tracker;` and retry.
- **Communications link failure**: start the MySQL service and confirm it listens on port `3306`.
- **Port 8080 already in use**: stop the other app using port 8080 or set `server.port=8081`, then open `http://localhost:8081`.
- **Java version error**: verify `java -version` reports Java 17 or newer and VS Code uses that JDK.
- **Maven cannot resolve Spring Boot 4.1.2**: confirm the version is published and available in your Maven repository. If not, change the parent version in `pom.xml` to a published Spring Boot version compatible with your JDK, then reload Maven.

## Project structure

```text
expense_tracker/
├── pom.xml
├── README.md
└── src/
    └── main/
        ├── java/com/example/expensetracker/
        │   ├── ExpenseTrackerApplication.java
        │   └── expense/
        │       ├── Expense.java
        │       ├── ExpenseRepository.java
        │       └── ExpenseController.java
        └── resources/
            ├── application.properties
            └── static/
                ├── index.html
                ├── styles.css
                └── app.js
```
