# LeaveMate

LeaveMate is an employee leave management app for Employees, Managers, and HR. Employees manage their leave requests and balances, Managers review team requests, and HR administers employee records and company leave settings.

## Stack

- React 19, Vite, React Router, and CSS
- Node.js and Express
- PostgreSQL with `pg`
- JWT authentication and bcrypt password hashing
- Multer multipart parsing for private profile and leave document uploads

## Project layout

```text
backend/
  server.js
  database.sql
  src/
    config/ controllers/ middleware/ models/ routes/ scripts/ utils/
frontend/
  public/
  src/
    api/ components/ context/ hooks/ pages/ routes/ utils/
0.0-Notes/
```

## Run locally

1. Install PostgreSQL and create/configure `backend/.env` from `backend/.env.example`. Never commit `.env`.
2. For a brand-new database only, run `npm run db:setup` in `backend/`. `database.sql` drops and recreates its tables, so do not use this command to update a database with data you need to keep.
3. After creating the original schema, run `npm run db:migrate-enhancements` in `backend/`. Run the same migration against an existing LeaveMate database; it adds profile, attachment, department, holiday, and cancellation support without dropping existing records.
4. Start the API from `backend/` with `npm run dev` (default port `8765`).
5. Start the web app from `frontend/` with `npm run dev`. Set `VITE_API_URL` when the API is not at `http://localhost:8765/api`.

## Features

- Employee leave balances, request history, notifications, and pending request edits/cancellation
- Manager team request review
- HR employee management, departments, holidays, leave types, and reports
- Required profile photos for Employees and Managers; optional for HR
- Private leave supporting documents (PDF, JPG, PNG, up to 10 MB)
- Role and ownership checks on the API

Uploaded files use generated filenames and are stored in `backend/uploads/`, which is ignored by Git. Leave documents are available only to the request owner, their Manager, and HR.

## Postman

Import `backend/postman/LeaveMate_Sprint1.postman_collection.json` and `backend/postman/LeaveMate_Local.postman_environment.json`. The collection includes role login, CRUD, validation, permission, and upload scenarios. Choose local files when running upload examples.

## Notes

See `0.0-Notes/API_Endpoints.md` for the API reference, `Sprint1_Setup_Guide.md` for local setup, and `Sprint4_Submission.md` for the project summary.
