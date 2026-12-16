# LeaveMate API Reference (Sprint 1 + Core Endpoints)

Base URL: `http://localhost:8765`

## Health
- `GET /api/health` — Verifies Express server and PostgreSQL connection.

## Authentication (`/api/auth`) — Sprint 1 Core
- `POST /api/auth/login` — Unified login for Employee, Manager, and HR (`email`, `password`). Returns JWT token and user profile.
- `POST /api/auth/register` — Registers a new user and initializes annual `leave_balance` rows.
- `GET /api/auth/me` — Returns current authenticated user profile (`Bearer <token>`).
- `POST /api/auth/logout` — Stateless logout endpoint (`Bearer <token>`).
- `PATCH /api/auth/change-password` — Updates logged-in user's password.

## Employee Leave Operations (`/api/leaves`)
- `GET /api/leaves/types` — Lists all leave types (`Sick`, `Casual`, `Annual`, `Maternity`).
- `GET /api/leaves/balances?year=2026` — Returns employee's leave balances.
- `GET /api/leaves/my-requests` — Lists employee's past & pending leave requests.
- `POST /api/leaves/apply` — Submits a leave request (`leave_type_id`, `start_date`, `end_date`, `reason`).
- `GET /api/leaves/notifications` — Lists employee's notifications.
- `PATCH /api/leaves/notifications/:id/read` — Marks a notification as read.

## Manager Operations (`/api/manager`) — Requires `Manager` or `HR` role
- `GET /api/manager/requests?status=Pending` — Lists team leave requests.
- `PATCH /api/manager/requests/:id/review` — Approves or rejects a pending request (`{ "decision": "Approved" | "Rejected" }`), atomically updates `leave_balance`, and creates a `notification`.

## HR Management & Reports (`/api/hr`) — Requires `HR` role
- `GET /api/hr/employees?year=2026` — Lists all employees and annual leave totals.
- `POST /api/hr/employees` — Adds a new employee.
- `PATCH /api/hr/employees/:id` — Updates employee details or `status` (`Active` / `Inactive`).
- `GET /api/hr/leave-types` — Lists leave types for HR management.
- `POST /api/hr/leave-types` — Creates a leave type and provisions balances for active employees.
- `PATCH /api/hr/leave-types/:id` — Updates a leave type.
- `DELETE /api/hr/leave-types/:id` — Deletes a leave type with no request history; returns `409` when requests refer to it.
- `GET /api/hr/requests` — Lists all leave requests across the company.
- `GET /api/hr/reports/summary?year=2026` — Returns dashboard KPIs and leaves per employee.
- `GET /api/hr/reports/on-leave-today?date=YYYY-MM-DD` — Lists employees on approved leave on the specified date.

All `/api/hr` routes require a valid token for an HR account. Public registration always creates an Employee account; HR assigns manager and HR roles.
