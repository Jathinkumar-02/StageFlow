# StageFlow – Microservices-Based Event Ticketing & Capacity Management System

StageFlow is a distributed, full-stack event management and ticket reservation platform engineered with Spring Boot microservices, Spring Cloud Netflix Eureka, Spring Cloud Gateway, and a React single-page application. The platform provides end-to-end event capacity tracking, atomic seat holding with pessimistic database locking, automated hold expiration, role-based access control, and centralized gateway routing.

---

## 1. System Architecture

```text
                  React Frontend (:5173)
                            │
                            ▼ (HTTP / JWT Bearer)
                   API Gateway (:8080)
                            │
                            ▼ (Lookup via Eureka)
                   Eureka Server (:8761)
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
    User Service      Event Service      Booking Service
       (:8081)            (:8082)            (:8083)
         │                  ▲                  │
         │                  │── OpenFeign ─────┘ (reserve / release capacity)
         │                  │
         └──────── PostgreSQL (stageflow_db) ──┘
```

### Architecture Highlights
- **Single Public Entry Point**: The React frontend talks exclusively to **API Gateway** on port `8080`. Frontend clients never call individual microservices directly.
- **Service Discovery**: Microservices register dynamically with **Eureka Server** (`:8761`). The Gateway and Feign clients resolve network addresses using logical service IDs (`lb://user-service`, `lb://event-service`, `lb://booking-service`).
- **Synchronous Capacity Integration**: When holding or cancelling a seat, **Booking Service** communicates directly with **Event Service** using declarative **Spring Cloud OpenFeign** clients.
- **Stateless Authorization**: Authentication is managed through cryptographically signed HMAC-SHA JSON Web Tokens (JWT) verified independently by downstream microservices.
- **Concurrency & Race Condition Prevention**: Seat allocation employs JPA `PESSIMISTIC_WRITE` row locks, while event capacity management uses atomic database decrement and increment operations.

---

## 2. Microservice Catalog & Port Assignments

| Service Name | Port | Technology | Primary Role |
| :--- | :--- | :--- | :--- |
| **Eureka Server** | `8761` | Spring Cloud Netflix Eureka Server | Service Registry & Discovery Directory |
| **API Gateway** | `8080` | Spring Cloud Gateway (WebFlux), Netty | Centralized Routing, Reverse Proxy, CORS Filtering |
| **User Service** | `8081` | Spring Boot 4, Spring Security, JPA | Registration, Authentication, Password Hashing, JWT Issuance |
| **Event Service** | `8082` | Spring Boot 4, Spring Security, JPA | Event Catalog CRUD, Atomic Capacity Reservation & Release |
| **Booking Service** | `8083` | Spring Boot 4, OpenFeign, JPA, Scheduling | Seat Generation, Seat Holds, Pessimistic Locking, Expiration Worker |
| **StageFlow Frontend** | `5173` | React 19, Vite, Tailwind CSS v4 | Interactive UI, Seat Selection Grid, Admin Portals |

---

## 3. Component Deep Dive

### 3.1 Eureka Server (`:8761`)
- **Role**: Operates as the standalone service discovery directory.
- **Configuration**: Self-registration is disabled (`eureka.client.register-with-eureka=false`, `eureka.client.fetch-registry=false`).
- **Function**: Other microservices announce their IP address, port, and health heartbeat; the API Gateway and OpenFeign clients query Eureka to locate target instances. Eureka contains no business logic or persistence.

### 3.2 API Gateway (`:8080`)
- **Role**: Reactive gateway implemented on Spring Cloud Gateway with Project Reactor and Netty (WebFlux).
- **Routing Rules**:
  - `/api/auth/**` &rarr; `lb://user-service`
  - `/api/users/**` &rarr; `lb://user-service`
  - `/api/events/**` &rarr; `lb://event-service`
  - `/api/bookings/**` &rarr; `lb://booking-service`
- **CORS Configuration**: Handles browser preflight `OPTIONS` requests and allows traffic from `http://localhost:5173` across `GET`, `POST`, `PUT`, `DELETE`.
- **Note**: Spring MVC dependencies are strictly excluded to maintain non-blocking reactive performance.

### 3.3 User Service (`:8081`)
- **Role**: Handles identity management, credential encryption, and role assignment.
- **Security Rule**: Public registration (`POST /api/auth/register`) strictly assigns `ROLE_USER`. Elevation to `ROLE_ADMIN` is performed directly via database administration.
- **Endpoints**:
  - `POST /api/auth/register`: Create user account.
  - `POST /api/auth/login`: Validate credentials with BCrypt; issues signed JWT.
  - `GET /api/users/me`: Return authenticated user profile.
  - `GET /api/users`: General user listing.
  - `GET /api/users/admin/all`: Admin-only directory (`@PreAuthorize("hasRole('ADMIN')")`).

### 3.4 Event Service (`:8082`)
- **Role**: Maintains event records, schedule metadata, venue details, and capacity counters.
- **Capacity Management**:
  - `POST /api/events/{id}/reserve-capacity`: Decrements available seats atomically (`availableSeats = availableSeats - 1`) if `availableSeats > 0`.
  - `POST /api/events/{id}/release-capacity`: Increments available seats atomically (`availableSeats = availableSeats + 1`) if `availableSeats < capacity`.
- **Authorization**:
  - Public / User: View events (`GET /api/events`, `GET /api/events/{id}`, `GET /api/events/{id}/capacity`).
  - Admin Only: Create, edit, and delete events (`POST`, `PUT`, `DELETE`).
  - Internal Service Access: Capacity reservation and release endpoints are configured for seamless inter-service access from the Booking Service.

### 3.5 Booking Service (`:8083`)
- **Role**: Orchestrates seat states, seat holding, and booking lifecycles.
- **Seat Management**:
  - Admin explicitly triggers seat layout generation: `POST /api/bookings/seats/generate/{eventId}`.
  - Listing seats (`GET /api/bookings/seats/event/{eventId}`) returns an empty list if seats have not yet been generated (no silent auto-generation).
- **Seat States**: `AVAILABLE` &rarr; `HELD` &rarr; `BOOKED` (or returns to `AVAILABLE` on cancel/expiration).
- **Booking States**: `PENDING` &rarr; `CONFIRMED` / `CANCELLED` / `EXPIRED`.
- **Pessimistic Concurrency**: Holds acquire a database row lock via `@Lock(LockModeType.PESSIMISTIC_WRITE)` to prevent race conditions when concurrent users target the same seat.
- **Automated Hold Expiration**: A Spring `@Scheduled` background worker checks every 30 seconds for held seats exceeding the 5-minute threshold, automatically resetting them to `AVAILABLE`, transitioning the booking to `EXPIRED`, and invoking `releaseCapacity` on Event Service.
- **Inter-Service Communication**: Communicates with Event Service via `@FeignClient(name = "event-service")` for event verification and capacity reservation.

### 3.6 Frontend (`:5173`)
- **Role**: Single Page Application built with React 19, Vite, Tailwind CSS v4, and Lucide icons.
- **Integration**: All API requests route to `http://localhost:8080`.
- **State Management**:
  - Stores JWT in `localStorage` under key `stageflow_token`.
  - Stores cached user payload under `stageflow_user`.
  - Axios interceptor automatically attaches `Authorization: Bearer <token>` to outbound requests.
- **Seat Selector Contract**:
  - Visually formats seat labels (e.g., `A1`, `B3`).
  - Submits the numeric database identifier (`seat.id`) to the backend booking endpoints.
- **Role-Based Views**: Conditionally renders admin management actions (Create Event, Edit Event, Generate Seats, View User Directory) while client-side route guards (`ProtectedRoute.jsx`) block unauthorized navigation. Backend security filters remain authoritative.

---

## 4. Security Architecture & RBAC

### JWT Specification
- **Algorithm**: HMAC-SHA (HS256 / HS384 / HS512 via JJWT 0.12.6).
- **Subject**: User email address (`sub`).
- **Claims**: `role` (`ROLE_USER` or `ROLE_ADMIN`), user ID.
- **Secret Key**: Configured via the `STAGEFLOW_JWT_SECRET` environment variable across all secured services.

### Role Hierarchy & Admin Elevation
By design, all public registrations produce standard `USER` accounts. To elevate a user to `ADMIN`, execute the following query in PostgreSQL:

```sql
UPDATE users
SET role = 'ADMIN'
WHERE email = 'admin@example.com';
```

---

## 5. Database Setup (PostgreSQL)

All business microservices connect to a shared PostgreSQL database named `stageflow_db`.

### 1. Create the Database
```sql
CREATE DATABASE stageflow_db;
```

### 2. Configuration Parameters
Each Spring Boot service configures its datasource in `application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/stageflow_db
spring.datasource.username=postgres
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:YOUR_POSTGRES_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.hibernate.ddl-auto=update
```

> [!TIP]
> Hibernate automatically creates and updates tables (`users`, `events`, `seats`, `bookings`) upon service startup.

---

## 6. Monorepo Project Structure

```text
D:\StageFlow
├── eureka-server/           # Service discovery registry (:8761)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
├── api-gateway/             # Spring Cloud Gateway reverse proxy (:8080)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
├── user-service/            # Identity, authentication & JWT provider (:8081)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
├── event-service/           # Event catalog & capacity manager (:8082)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
├── booking-service/         # Seat generation, holds & booking worker (:8083)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
├── stageflow-frontend/      # React 19 / Vite client (:5173)
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   └── src/
├── .gitignore               # Monorepo global ignore configuration
└── README.md                # Project master documentation
```

---

## 7. Local Startup Order

To allow services to register and discover dependencies smoothly, start components in the following sequence:

1. **PostgreSQL**: Ensure the PostgreSQL server is running and `stageflow_db` is created.
2. **Eureka Server** (`:8761`): Start first so the service registry is active.
3. **User Service** (`:8081`): Initializes user and auth schema.
4. **Event Service** (`:8082`): Initializes event tables and capacity endpoints.
5. **Booking Service** (`:8083`): Discovers Event Service through Eureka; starts the hold expiration scheduler.
6. **API Gateway** (`:8080`): Discovers all downstream routes.
7. **Frontend** (`:5173`): Vite development server; connects to API Gateway.

---

## 8. Build & Execution Commands

### 8.1 Backend Microservices
Open a terminal in the directory of any microservice (`eureka-server`, `api-gateway`, `user-service`, `event-service`, `booking-service`):

```powershell
# Compile sources
.\mvnw.cmd clean compile

# Run tests
.\mvnw.cmd test

# Package runnable JAR (excluding test execution)
.\mvnw.cmd clean package -DskipTests

# Start the Spring Boot application locally
.\mvnw.cmd spring-boot:run
```

*(On macOS/Linux, replace `.\mvnw.cmd` with `./mvnw`)*

### 8.2 Frontend
Open a terminal in `stageflow-frontend/`:

```powershell
# Install npm dependencies
npm install

# Start local development server (http://localhost:5173)
npm run dev

# Create optimized production build (output in dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## 9. GitHub Setup & Best Practices

When committing and pushing this monorepo to a remote GitHub repository:

1. **Verify No Sensitive Data**:
   Ensure real database passwords and private API keys are not committed. Use environment variables:
   - `SPRING_DATASOURCE_PASSWORD`
   - `STAGEFLOW_JWT_SECRET`
2. **Global `.gitignore`**:
   The root `.gitignore` excludes `target/`, `node_modules/`, `dist/`, `.settings/`, `.classpath`, and `.env` files.
3. **Initialize Repository**:
   ```powershell
   git init -b main
   git add .
   git commit -m "feat: complete StageFlow microservices monorepo"
   git remote add origin https://github.com/YOUR_USERNAME/StageFlow.git
   git push -u origin main
   ```

---

## 10. Future Deployment Considerations

When moving from local development to production or containerized environments:
- **Containerization**: Create multi-stage `Dockerfile` definitions for each backend service (using Eclipse Temurin JDK 21) and an Nginx container for `stageflow-frontend`.
- **Orchestration**: Deploy using Docker Compose or Kubernetes manifests with internal DNS mappings replacing `localhost`.
- **Configuration Management**: Centralize runtime configurations using environment variable injection or Spring Cloud Config Server.
- **Database Partitioning**: Migrate from a shared PostgreSQL database (`stageflow_db`) to isolated per-service databases (`stageflow_user_db`, `stageflow_event_db`, `stageflow_booking_db`) for true bounded-context isolation.
