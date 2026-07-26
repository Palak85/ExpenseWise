# ExpenseWise — Personal Expense Tracker

ExpenseWise is a production-grade, secure, and responsive full-stack personal finance management web application. It empowers users to track their income and expenses, set monthly budgets, visualize categories and trends using charts, and manage their profile securely under isolated access controls.

This project is structured step-by-step to serve as a comprehensive learning guide for Java, Spring Boot, Spring Security, JPA, and React.js.

---

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Database Design](#database-design)
3. [JPA Entity Models](#jpa-entity-models)
4. [API Design Specification](#api-design-specification)
5. [Frontend Layout & Page Flow](#frontend-layout--page-flow)
6. [Security & Isolation Strategy](#security--isolation-strategy)
7. [Step-by-Step Development Roadmap](#step-by-step-development-roadmap)
8. [Testing & Quality Assurance Strategy](#testing--quality-assurance-strategy)
9. [Deployment Strategy](#deployment-strategy)
10. [Git & Repository Strategy](#git--repository-strategy)

---

## System Architecture

ExpenseWise uses a modern decoupled architecture: a stateless RESTful Spring Boot API backend communicating over JSON with a React Single Page Application (SPA) frontend.

### Backend Layered Design
The backend is structured into clear layers to enforce the separation of concerns:
```
[Client (React Application)]
      │ (HTTPS + JSON + JWT Token)
      ▼
[Controller Layer] (com.expensewise.controller)
   - Exposes REST API endpoints.
   - Handles HTTP request mapping and sends proper HTTP statuses.
   - Leverages Bean Validation (@Valid) to validate client inputs.
   - Returns and accepts DTOs (Data Transfer Objects) only.
      │
      ▼
[DTO / Mapper Layer] (com.expensewise.dto / com.expensewise.mapper)
   - Transforms entity models to client-safe DTOs and vice-versa.
      │
      ▼
[Service Layer] (com.expensewise.service)
   - Contains business logic, calculations, transaction control (@Transactional), and validation logic.
   - Orchestrates communication between entities and repositories.
      │
      ▼
[Repository Layer] (com.expensewise.repository)
   - Spring Data JPA Interfaces.
   - Executes database operations, custom query methods, and JPQL.
      │
      ▼
[Entity Layer] (com.expensewise.entity)
   - JPA Entities mapping directly to MySQL database tables.
      │
      ▼
[MySQL Database]
```

### Global Exception Handler
A centralized controller advice (`@RestControllerAdvice`) intercepts all runtime exceptions thrown by any backend layer and maps them to standard JSON error responses:
```json
{
  "timestamp": "2026-07-26T00:20:00Z",
  "status": 404,
  "message": "Transaction not found with ID: 15",
  "path": "/api/transactions/15"
}
```

---

## Database Design

The database schema is optimized for speed, relationships, and user-specific security partitions.

### Entity Relationship Diagram
```mermaid
erDiagram
    USERS ||--o{ TRANSACTIONS : "has many"
    USERS ||--o{ BUDGETS : "defines many"
    CATEGORIES ||--o{ TRANSACTIONS : "classifies many"

    USERS {
        bigint id PK "AUTO_INCREMENT"
        varchar name "NOT NULL"
        varchar email UK "NOT NULL"
        varchar password "NOT NULL (BCrypt hashed)"
        timestamp created_at
        timestamp updated_at
    }

    CATEGORIES {
        bigint id PK "AUTO_INCREMENT"
        varchar name "NOT NULL (e.g. Food, Salary)"
        varchar type "NOT NULL (INCOME / EXPENSE)"
    }

    TRANSACTIONS {
        bigint id PK "AUTO_INCREMENT"
        decimal amount "NOT NULL"
        varchar type "NOT NULL (INCOME / EXPENSE)"
        varchar description
        date date "NOT NULL"
        varchar payment_method "NOT NULL (e.g. CASH, UPI)"
        bigint category_id FK "NOT NULL"
        bigint user_id FK "NOT NULL"
        timestamp created_at
        timestamp updated_at
    }

    BUDGETS {
        bigint id PK "AUTO_INCREMENT"
        decimal amount "NOT NULL"
        int month "NOT NULL"
        int year "NOT NULL"
        bigint user_id FK "NOT NULL"
        timestamp created_at
        timestamp updated_at
    }
```

### Database Optimization: Indexes
To ensure fast page load speeds when tables grow, we will create indexes on:
1. `users.email` (Unique Index for fast login lookup).
2. `transactions.user_id` & `transactions.date` (Composite index for dashboard queries and date ranges).
3. `budgets.user_id` & `budgets.year` & `budgets.month` (Composite index for tracking monthly budget constraints).

---

## JPA Entity Models

### User Entity
- Represents application accounts.
- Password is encrypted using the BCrypt hashing algorithm inside the service layer.

### Category Entity
Categories categorize transaction events. Below are the pre-seeded default categories:
*   **EXPENSE categories**: Food, Transport, Shopping, Education, Entertainment, Medical, Rent, Utilities, Travel, Bills, Others.
*   **INCOME categories**: Salary, Freelancing, Scholarship, Bonus, Business, Investment, Pocket Money, Others.

### Transaction Entity
- Stores transactional records with fields: `amount`, `type` (Enum: `INCOME` or `EXPENSE`), `category` (Category link), `description`, `date`, `paymentMethod` (Enum: `CASH`, `CREDIT_CARD`, `DEBIT_CARD`, `BANK_TRANSFER`, `UPI`, `WALLET`, `OTHER`), and `user` (User ownership link).

### Budget Entity
- Tracks spending limits per month/year (e.g. July 2026).
- Set and modified per user.

---

## API Design Specification

The backend will expose a clean, RESTful JSON API using standardized status codes (200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found).

### Authentication Endpoints
#### `POST /api/auth/register`
Registers a new user account.
*   **Request Body**:
    ```json
    {
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "password": "securePassword123"
    }
    ```
*   **Success Response** (201 Created):
    ```json
    {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "message": "User registered successfully"
    }
    ```

#### `POST /api/auth/login`
Authenticates a user and generates a JWT.
*   **Request Body**:
    ```json
    {
      "email": "jane.doe@example.com",
      "password": "securePassword123"
    }
    ```
*   **Success Response** (200 OK):
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJqYW5lLmRvZUBleGFtcGxlLmNvbSIsImlhdCI6MTY5...",
      "tokenType": "Bearer",
      "expiresIn": 86400000,
      "name": "Jane Doe",
      "email": "jane.doe@example.com"
    }
    ```

---

### Transactions Endpoints (Bearer Token Required)
All transactions are authenticated. The user ID is retrieved from the token, not the request.

#### `GET /api/transactions?page=0&size=10&sort=date,desc&type=EXPENSE&category=Food`
Retrieve a paginated, sorted, and optionally filtered list of transactions.
*   **Success Response** (200 OK): Paginated JSON array.

#### `POST /api/transactions`
Create a new transaction.
*   **Request Body**:
    ```json
    {
      "amount": 250.00,
      "type": "EXPENSE",
      "categoryId": 1,
      "description": "Weekly grocery list shopping",
      "date": "2026-07-26",
      "paymentMethod": "UPI"
    }
    ```
*   **Success Response** (201 Created): Returns the created Transaction Response DTO.

#### `GET /api/transactions/{id}`
Retrieve a single transaction. It verifies ownership before returning the record.

#### `PUT /api/transactions/{id}`
Update an existing transaction.
*   **Request Body**: Similar to creation payload.
*   **Success Response** (200 OK): Returns the updated Transaction Response DTO.

#### `DELETE /api/transactions/{id}`
Remove a transaction. Returns (204 No Content) upon success.

---

### Budget Endpoints (Bearer Token Required)
#### `GET /api/budgets`
Gets current budget targets.

#### `POST /api/budgets`
Set monthly budget targets.
*   **Request Body**:
    ```json
    {
      "amount": 1500.00,
      "month": 7,
      "year": 2026
    }
    ```

---

### Reports & Dashboard Analytics (Bearer Token Required)
#### `GET /api/reports/summary`
Returns total income, total expenses, and current balance for the authenticated user in the current month.
```json
{
  "totalIncome": 5000.00,
  "totalExpenses": 1200.00,
  "balance": 3800.00,
  "monthlyBudgetLimit": 2000.00,
  "budgetUsed": 1200.00,
  "budgetRemaining": 800.00,
  "budgetUsagePercentage": 60.0
}
```

#### `GET /api/reports/categories`
Provides category-wise aggregations of expenses for chart visualization.

#### `GET /api/reports/monthly`
Provides month-over-month history comparisons (Income vs Expense trends).

---

## Frontend Layout & Page Flow

We will structure the frontend with a modern fintech SaaS dashboard appearance using **React + Vite**, utilizing a layout template with side-navigation.

```
[Public Pages (No Auth)]
  ├── Root landing page (/) - Features presentation, call to action
  ├── Login (/login) - Form with stateful validation & API call
  └── Register (/register) - User registration form

[Authenticated Pages (Layout wrapper with sidebar & header)]
  ├── Dashboard (/dashboard) - Visual cards, recent items list, category pie chart
  ├── Incomes (/income) - Income list, add/edit modals, search & filters
  ├── Expenses (/expenses) - Expense list, add/edit modals, search & filters
  ├── Budget Tracker (/budget) - Set monthly target, circular progress bar, warnings
  ├── Reports & Charts (/reports) - Deep historical details, exports, trends
  └── Profile Settings (/profile) - Modify name, change passwords
```

---

## Visual Design System (Cyber Sunset Theme)

To create a premium, high-energy SaaS dashboard interface, we will configure the frontend CSS framework (Tailwind & custom properties) with the **Cyber Sunset** theme details.

### Palette Configuration
- **Background & Canvas**: Warm Cream (`#fef9ef`) to reduce glare and offer a welcoming, high-end look.
- **Card Surfaces**: Pure White (`#ffffff`) for elevated container levels.
- **Primary Color**: Electric Pink (`#b60055`) for main CTAs, active selections, and interactive focuses.
- **Primary Container**: Deep Fuchsia (`#e4006c`).
- **Secondary Color**: Burnt Orange (`#904d00`) for secondary visual metrics, gains, or warnings.
- **Secondary Container**: Bright Amber (`#fd8b00`).
- **Tertiary Color**: Deep Violet (`#7000ff`) for analytical chart plots or hover cues.
- **Text & Contrast**: Charcoal (`#1d1c16`) for primary labels and text; Wine Grey (`#5c3f45`) for secondary descriptions.
- **Outline & Borders**: Muted Pink-Grey (`#e5bcc4` for variant, `#906e75` for standard outlines).

### Typography System
We use the **Inter** font family with a bold-to-black weight axis for headings and editorial contrast, and relaxed line heights for comfortable data reading:
- **Display Bold**: `64px`, Weight `800`, Line-height `1.1`, Letter-spacing `-0.04em`.
- **Display Bold (Mobile)**: `40px`, Weight `800`, Line-height `1.1`, Letter-spacing `-0.03em`.
- **Headline Large**: `32px`, Weight `700`, Line-height `1.2`, Letter-spacing `-0.02em`.
- **Headline Small**: `24px`, Weight `700`, Line-height `1.3`, Letter-spacing `-0.01em`.
- **Body Large**: `18px`, Weight `400`, Line-height `1.6`.
- **Body Medium**: `16px`, Weight `400`, Line-height `1.6`.
- **Label Semi-bold**: `14px`, Weight `600`, Line-height `1.0`, Letter-spacing `0.02em`.

### Spacing & Layout Grid
- **Pill Shape Constraints**: Interactive UI elements (buttons, inputs, status badges) use a rounded-full pill design (`rounded: full` or `9999px`).
- **Surface Rounding**: Core cards and dialog overlays use custom `rounded-xl` corners (`24px` / `1.5rem`) to maintain visual softness.
- **Fluid Layout**:
  - Desktop: 12-column grid, `24px` gutter, `64px` outer margins.
  - Mobile: 4-column grid, `16px` gutter, `16px` outer margins.
- **Sunset Glow Elevation**: High-depth items use a custom ambient shadow drop:
  `box-shadow: 0 10px 30px rgba(182, 0, 85, 0.08)` (8% Electric Pink tint instead of generic dark grey).

---

## Security & Isolation Strategy

1.  **Strict Data Isolation**: Under no circumstances will a query fetch data using client-provided user IDs. The current user is authenticated via Spring Security Context.
2.  **Spring Security Configuration**:
    - Disables CSRF (stateless API design).
    - Enables CORS to explicitly authorize request origins from the React app.
    - Requires authorization on all `/api/**` routes except `/api/auth/**`.
3.  **Password Safety**: We use BCrypt with a standard work factor (strength of 10) to hash user passwords prior to persistence.
4.  **JWT Verification Flow**:
    - The client sends the token in the `Authorization: Bearer <token>` header.
    - The backend intercepts the request (`JwtAuthenticationFilter`), parses the token, checks signature validity and expiration, sets the Authentication object in the Security Context, and routes the request.

---

## Step-by-Step Development Roadmap

We will tackle the implementation in the following sequential order:

*   **PHASE 1**: Spring Boot project setup
*   **PHASE 2**: MySQL database configuration
*   **PHASE 3**: User entity and registration
*   **PHASE 4**: DTOs and validation
*   **PHASE 5**: Global exception handling
*   **PHASE 6**: Login and JWT authentication
*   **PHASE 7**: Transaction entity
*   **PHASE 8**: Income and Expense CRUD
*   **PHASE 9**: Budget module
*   **PHASE 10**: Dashboard APIs
*   **PHASE 11**: Reports and analytics APIs
*   **PHASE 12**: React + Vite setup
*   **PHASE 13**: Tailwind UI and layout
*   **PHASE 14**: Authentication frontend
*   **PHASE 15**: Dashboard frontend
*   **PHASE 16**: Income and Expense frontend
*   **PHASE 17**: Transactions frontend
*   **PHASE 18**: Budget frontend
*   **PHASE 19**: Reports and charts
*   **PHASE 20**: Profile and settings
*   **PHASE 21**: Frontend validation and error handling
*   **PHASE 22**: Backend testing
*   **PHASE 23**: Frontend testing
*   **PHASE 24**: Integration testing
*   **PHASE 25**: Git/GitHub setup
*   **PHASE 26**: Build and Deployment

---

## Testing & Quality Assurance Strategy

1.  **Backend Testing**:
    - Service Layer: Unit tests with Mockito mocking the Repository layers.
    - Controller Layer: Integration tests using MockMvc testing JSON responses and security rules.
2.  **Frontend Testing**:
    - Components and unit behaviors using Vitest.
3.  **API Verification**:
    - We will write postman tests to verify JWT validations, exception structures, and CRUD features.

---

## Deployment Strategy

*   **Backend Application**: Packaged as a standalone executable JAR using `mvn clean package`. Executed in a secure Java runtime container or systemd service.
*   **Database**: Production-ready MySQL database service instance configured with proper environment parameters.
*   **Frontend Application**: Compiled to highly optimized static assets (HTML, CSS, JS) via Vite's production bundler (`npm run build`), suitable for distribution via CDNs (Vercel, Netlify, AWS S3).

---

## Git & Repository Strategy

- Git repository will be initialized in the project directory.
- A standard `.gitignore` template for Maven and Node will be applied immediately.
- Branches will follow a clear structure:
  - `main`: Clean production releases.
  - `dev`: Active integration branch.
  - `feature/*`: Short-lived features (e.g. `feature/jwt-auth`, `feature/budget`).

---

## Setup & Local Run Guide (From Scratch)

Follow these instructions to configure and execute ExpenseWise locally after downloading or cloning from GitHub:

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   **Java Development Kit (JDK 21)** or higher.
*   **Node.js (v18+)** and **npm** package manager.
*   **MySQL Server** (active and running locally on port `3306`).
*   **Apache Maven** (optional, you can use standard maven wrappers if configured, or direct IDE runs).

---

### 2. Database Configuration
1.  Open your MySQL Command Line Client or preferred database tool (e.g. Workbench, TablePlus) and log in:
    ```sql
    mysql -u root -p
    ```
2.  Create the default project database schema:
    ```sql
    CREATE DATABASE expensewise_db;
    ```
3.  Open the backend configurations file [application.properties](file:///Users/palaksingh/Desktop/JavaProject/src/main/resources/application.properties) and update the credentials matching your local MySQL server instance:
    ```properties
    spring.datasource.username=YOUR_MYSQL_USERNAME (e.g., root)
    spring.datasource.password=YOUR_MYSQL_PASSWORD (e.g., yourSecurePassword)
    ```

---

### 3. Build & Run Backend (Spring Boot)
1.  Open your terminal, navigate to the root directory `JavaProject/` where `pom.xml` is located.
2.  Clean compile, download dependencies, and compile classes:
    ```bash
    mvn clean install
    ```
3.  Execute the Spring Boot application server:
    ```bash
    mvn spring-boot:run
    ```
    *Note: On initial boot, Spring Security will secure endpoints, and the Database Seeder will automatically populate 19 transactional categories inside your database. You will see SQL logs showing category check inserts.*
4.  The backend server is active at `http://localhost:8080`.

---

### 4. Build & Run Frontend (React Client)
1.  Open a second terminal window (leaving the backend active).
2.  Navigate to the `frontend` subdirectory:
    ```bash
    cd frontend
    ```
3.  Install npm node dependencies:
    ```bash
    npm install
    ```
4.  Launch the hot-reloading development client:
    ```bash
    npm run dev
    ```
5.  Click the local URL output in the terminal (usually `http://localhost:5173`) to launch the application.

---

### 5. Running Automated Tests
To verify code logic integrity, run the backend unit tests from the root workspace directory:
```bash
mvn test
```
All 8 mock service tests and spring boot context checks should complete successfully with zero failures.








When you run **`mvn test`**, you are telling Maven (your Java build tool) to compile your project and execute all the automated test suites written in the `src/test/java` directory.

In this project, `mvn test` runs **8 automated tests** using **JUnit 5** and **Mockito** (a mock testing framework). Here is exactly what those tests are checking under the hood:

---

### 1. Spring Context Validation (`ExpenseWiseApplicationTests.java`)
*   **What it does**: Boots up the application in a temporary testing context.
*   **What it checks**: Verifies that your database configurations, Spring Security setups, and internal beans compile and start up cleanly without crashing.

### 2. User Accounts Logic (`UserServiceImplTest.java`)
*   **Test 1 (Successful Sign-up)**: Verifies that registering a new user encrypts their password using BCrypt and saves the user record.
*   **Test 2 (Duplicate Check)**: Confirms that if a user tries to register with an email that is already registered, the backend stops the signup and throws a `UserAlreadyExistsException`.
*   **Test 3 & 4 (Lookup checks)**: Checks that searching for user details returns the user when they exist and throws an error when they don't.

### 3. Transactions & Security Isolation (`TransactionServiceImplTest.java`)
*   **Test 1 (Successful retrieval)**: Verifies that a user can fetch details of their logged cash flows.
*   **Test 2 (Not Found check)**: Verifies that requesting a transaction ID that doesn't exist returns a clean `ResourceNotFoundException`.
*   **Test 3 (Security ownership check)**: **This is the most critical test.** It simulates a scenario where User B (attacker) attempts to retrieve a transaction belonging to User A. The test verifies that the system detects the ownership mismatch, blocks the database read, and throws an `AccessDeniedException`.

---

### Why is running `mvn test` useful?
1.  **Zero Database Bloat**: It runs in a sandbox using **mock repositories**. None of the tests write dummy data or delete rows from your actual `expensewise_db` database.
2.  **Automatic Safety Net**: If you edit your Java code in the future and accidentally break a security check or user registration parameter, `mvn test` will catch the error and show a `BUILD FAILURE` log, letting you know exactly which file and line broke before you commit or deploy the code.