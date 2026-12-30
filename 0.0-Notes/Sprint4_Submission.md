# LeaveMate Sprint 4

## Deliverables

- Role dashboards: employees can apply for leave, review balances and request history, and read notifications; managers can review team requests; HR can view leave reports, employees, and leave types.
- Authentication validation: email format, full name, department length, and password length/number rules are checked in the browser and again by the API.
- Leave type CRUD: HR can create, retrieve, update, and delete leave types. Deletion is blocked when request history refers to the type.
- Employees can update and cancel their own pending leave requests and attach supporting files.
- Profile pictures are required for employees and managers and optional for HR. Leave documents are private to the request owner, their manager, and HR.
- HR can manage employee accounts, departments, holidays, and leave types. Employee deactivation retains leave history.
- Responsive Profile, employee management, department, and holiday pages use the established LeaveMate colour palette and components.
- RBAC: manager routes require Manager or HR; HR routes, including all leave type CRUD operations, require HR. Public registration cannot assign a privileged role.
- Clear feature organization: API calls live in `frontend/src/api`, screens in `frontend/src/pages`, and server endpoints and data logic in `backend/src/routes`, `controllers`, and `models`.

## Folder map

```text
backend/src/
  controllers/   Request handling and input validation
  middleware/    Authentication, role checks, and errors
  models/        PostgreSQL queries and transactions
  routes/        Employee, manager, HR, profile, and auth endpoints
  scripts/       Database setup, seed, and preserving migrations
  utils/         File storage, dates, tokens, and API responses
frontend/src/
  api/           Auth, employee leave, manager, and HR requests
  components/    Shared auth, leave, profile, layout, and UI components
  context/       AuthProvider and AuthContext
  pages/         Employee, manager, HR, login, and registration screens
  routes/        Guest and authenticated route guards
  utils/         Shared form validation
```

## Run locally

1. Create `backend/.env` from `backend/.env.example` and set the PostgreSQL connection values and JWT secret.
2. Create a new database using the scripts described in `0.0-Notes/Sprint1_Setup_Guide.md`. For an existing database, run `npm run db:migrate-enhancements` instead of the destructive initial schema script.
3. Start the API from `backend` with `npm run dev` (default port `8765`).
4. Start the UI from `frontend` with `npm run dev`. Set `VITE_API_URL` if the API is not at `http://localhost:8765/api`.
5. HR management pages are available after signing in with an HR account. Supporting documents and profile photos are stored in ignored `backend/uploads/`.
