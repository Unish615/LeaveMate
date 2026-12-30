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

## Profile (`/api/profile`)

All routes require a bearer token.
- `GET /api/profile` — Returns the signed-in user's profile.
- `PATCH /api/profile` — Updates the signed-in user's `full_name`.
- `PUT /api/profile/photo` — Uploads a JPG or PNG in the `photo` multipart field (maximum 5 MB).
- `GET /api/profile/photo` — Downloads the signed-in user's profile picture.

Employees and Managers must upload a profile picture before using leave or manager endpoints. HR profile pictures are optional. New and existing accounts without a picture are directed to the Profile page.

## Employee request changes and documents

- `PATCH /api/leaves/my-requests/:id` — Edits the signed-in employee's own pending request. Accepts `leave_type_id`, `start_date`, `end_date`, `reason`, and an optional `document` multipart file.
- `DELETE /api/leaves/my-requests/:id` — Cancels the signed-in employee's own pending request. It is retained with `Cancelled` status for the audit trail.
- `GET /api/leaves/requests/:id/document` — Downloads a request attachment for its owner, the owner's Manager, or HR.
- `POST /api/leaves/apply` — Still accepts the existing JSON body; it also accepts multipart form data with an optional `document` file.

Supporting documents accept PDF, JPG, or PNG files up to 10 MB. Uploads use generated names, are stored under ignored `backend/uploads/`, and are not served as public static files.

## HR directory and holiday management

All routes require an HR bearer token.
- `GET /api/hr/employees/:id` — Gets one employee record.
- `DELETE /api/hr/employees/:id` — Deactivates the account and keeps its leave history.
- `GET|POST /api/hr/departments` — Lists or creates departments.
- `PATCH|DELETE /api/hr/departments/:id` — Updates or deletes a department. Deletion returns `409` while employees use it.
- `GET /api/hr/holidays?year=2026` — Lists company holidays, optionally filtered by year.
- `POST /api/hr/holidays` — Creates a holiday.
- `PATCH|DELETE /api/hr/holidays/:id` — Updates or deletes a holiday.

## Database migration

After an existing database has the original `database.sql` schema, run `npm run db:migrate-enhancements` from `backend/`. The migration adds profile and document columns, the `Cancelled` request status, and department and holiday tables without dropping existing records. `database.sql` is for initial setup; it drops and recreates its tables when run.
