# LeaveMate - Sprint 1 Backend Setup Guide

- **Student:** Unish Gautam (Student ID: 250445 / Coventry ID: 17104074)
- **Module:** ST5007CEM Web Development
- **Stack:** Node.js, Express.js, PostgreSQL (pgAdmin 4), Postman

## 1. pgAdmin 4 Database Setup

1. Open **pgAdmin 4** and connect to your local PostgreSQL server.
2. Right-click **Databases** -> **Create** -> **Database...**
   - Database name: `leavemate_db`
   - Click **Save**.
3. Right-click `leavemate_db` -> **Query Tool**.
4. For a brand-new database only, click **Open File** and select `LeaveMate/backend/database.sql`.
5. Click **Execute / Run (F5)** to create the original 5 ERD tables and demo seed data. This file drops and recreates those tables; do not run it against a database whose data you need to keep.

## 2. Configure & Start Express Backend

1. Open terminal in `LeaveMate/backend`.
2. Copy `.env.example` to `.env`, then update `DB_PASSWORD` (and `DB_USER` / `DB_PORT` if different) to match your local PostgreSQL configuration.
3. Install dependencies (already installed if `node_modules` exists):
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   Or for standard run:
   ```bash
   npm start
   ```
   You should see:
   - `LeaveMate server running on http://localhost:8765`
   - `Connected to PostgreSQL database: leavemate_db`

After initial setup, run this migration once to add the new LeaveMate features. For an existing database, run the migration without re-running `database.sql` so existing records are preserved:
```bash
npm run db:migrate-enhancements
```
The migration adds profile photos, leave documents, cancellation status, departments, and holidays.

## 3. Alternative DB Setup via Node Scripts

For a brand-new database only, if PostgreSQL is running and `.env` is configured, you can also run:
```bash
npm run db:setup
```

## 4. Postman Testing

1. Open **Postman**.
2. Click **Import** and select both files inside `LeaveMate/backend/postman/`:
   - `LeaveMate_Sprint1.postman_collection.json`
   - `LeaveMate_Local.postman_environment.json`
3. Select the **LeaveMate Local** environment in the top-right dropdown.
4. Run `0. Health Check -> API & DB Health` to confirm Express + PostgreSQL connectivity.
5. Run the role login requests to populate `employeeToken`, `managerToken`, and `hrToken` in the environment. Employees and managers should then upload a profile photo before running their role endpoints.
6. Requests that demonstrate file uploads include a file field; choose a local test file when prompted.

### Demo Accounts (Password: `Password123!`)
| Role | Email | Password |
|------|-------|----------|
| Employee | `unish@company.com` | `Password123!` |
| Employee | `bikash@company.com` | `Password123!` |
| Employee | `sita@company.com` | `Password123!` |
| Manager | `mina@company.com` | `Password123!` |
| HR Admin | `hr@company.com` | `Password123!` |

HR can manage employees, departments, holidays, and leave types from the dashboard. Employees and managers must upload a JPG or PNG profile photo before using leave tools. Supporting leave documents accept PDF, JPG, or PNG files up to 10 MB.
