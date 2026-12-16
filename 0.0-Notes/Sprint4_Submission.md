# LeaveMate Sprint 4

## Deliverables

- Role dashboards: employees can apply for leave, review balances and request history, and read notifications; managers can review team requests; HR can view leave reports, employees, and leave types.
- Authentication validation: email format, full name, department length, and password length/number rules are checked in the browser and again by the API.
- Leave type CRUD: HR can create, retrieve, update, and delete leave types. Deletion is blocked when request history refers to the type.
- RBAC: manager routes require Manager or HR; HR routes, including all leave type CRUD operations, require HR. Public registration cannot assign a privileged role.
- Clear feature organization: API calls live in `frontend/src/api`, screens in `frontend/src/pages`, and server endpoints and data logic in `Backend/src/routes`, `controllers`, and `models`.

## Folder map

```text
Backend/src/
  controllers/   Request handling and input validation
  middleware/    Authentication, role checks, and errors
  models/        PostgreSQL queries and transactions
  routes/        Employee, manager, HR, and auth endpoints
frontend/src/
  api/           Auth, employee leave, manager, and HR requests
  components/    Shared forms, layout, and UI
  context/       AuthProvider and AuthContext
  pages/         Employee, manager, HR, login, and registration screens
  routes/        Guest and authenticated route guards
  utils/         Shared form validation
```

## Run locally

1. Create `Backend/.env` from `Backend/.env.example` and set the PostgreSQL connection values and JWT secret.
2. Create the database schema and seed demo accounts using the scripts described in `0.0-Notes/Sprint1_Setup_Guide.md`.
3. Start the API from `Backend` with `npm run dev` (default port `8765`).
4. Start the UI from `frontend` with `npm run dev`. Set `VITE_API_URL` if the API is not at `http://localhost:8765/api`.
5. HR-only leave type CRUD is available in the HR dashboard after signing in with an HR account.
