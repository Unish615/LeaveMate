-- ============================================================================
-- LeaveMate - PostgreSQL Database Schema & Seed Data (Sprint 1)
-- Compatible with pgAdmin 4 Query Tool & psql
--
-- HOW TO RUN IN pgAdmin 4:
--   1. Right-click "Databases" -> Create -> Database -> Name: leavemate_db
--   2. Right-click "leavemate_db" -> Query Tool
--   3. Open this file (database.sql) and click Execute (F5)
--
-- Demo Login Credentials (all seeded accounts use password: Password123!):
--   Employee : unish@company.com
--   Employee : bikash@company.com
--   Employee : sita@company.com
--   Manager  : mina@company.com
--   HR Admin : hr@company.com
-- ============================================================================

-- Drop existing tables in reverse dependency order for clean re-runs
DROP TABLE IF EXISTS notification CASCADE;
DROP TABLE IF EXISTS leave_request CASCADE;
DROP TABLE IF EXISTS leave_balance CASCADE;
DROP TABLE IF EXISTS leave_type CASCADE;
DROP TABLE IF EXISTS employee CASCADE;

-- ============================================================================
-- 1. EMPLOYEE TABLE
-- ============================================================================
CREATE TABLE employee (
    employee_id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'Employee'
        CHECK (role IN ('Employee', 'Manager', 'HR')),
    department VARCHAR(50) NOT NULL DEFAULT 'General',
    join_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'Active'
        CHECK (status IN ('Active', 'Inactive')),
    manager_id INT NULL REFERENCES employee(employee_id) ON DELETE SET NULL
);

-- Add this field for databases created from earlier versions of the schema.
ALTER TABLE employee
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- ============================================================================
-- 2. LEAVE_TYPE TABLE
-- ============================================================================
CREATE TABLE leave_type (
    leave_type_id SERIAL PRIMARY KEY,
    type_name VARCHAR(50) UNIQUE NOT NULL,
    default_days INT NOT NULL CHECK (default_days >= 0),
    description VARCHAR(255)
);

-- ============================================================================
-- 3. LEAVE_BALANCE TABLE
-- ============================================================================
CREATE TABLE leave_balance (
    balance_id SERIAL PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES employee(employee_id) ON DELETE CASCADE,
    leave_type_id INT NOT NULL REFERENCES leave_type(leave_type_id) ON DELETE CASCADE,
    year INT NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
    total_days INT NOT NULL CHECK (total_days >= 0),
    used_days INT NOT NULL DEFAULT 0 CHECK (used_days >= 0),
    remaining_days INT NOT NULL CHECK (remaining_days >= 0),
    UNIQUE (employee_id, leave_type_id, year)
);

-- ============================================================================
-- 4. LEAVE_REQUEST TABLE
-- ============================================================================
CREATE TABLE leave_request (
    request_id SERIAL PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES employee(employee_id) ON DELETE CASCADE,
    leave_type_id INT NOT NULL REFERENCES leave_type(leave_type_id) ON DELETE RESTRICT,
    reviewed_by INT NULL REFERENCES employee(employee_id) ON DELETE SET NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL CHECK (end_date >= start_date),
    total_days INT NOT NULL CHECK (total_days > 0),
    reason TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    applied_on TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_on TIMESTAMP NULL
);

-- ============================================================================
-- 5. NOTIFICATION TABLE
-- ============================================================================
CREATE TABLE notification (
    notification_id SERIAL PRIMARY KEY,
    employee_id INT NOT NULL REFERENCES employee(employee_id) ON DELETE CASCADE,
    request_id INT NULL REFERENCES leave_request(request_id) ON DELETE CASCADE,
    message VARCHAR(255) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Helpful Indexes
CREATE INDEX idx_employee_email ON employee(LOWER(email));
CREATE INDEX idx_employee_manager ON employee(manager_id);
CREATE INDEX idx_leave_request_employee ON leave_request(employee_id);
CREATE INDEX idx_leave_request_status ON leave_request(status);
CREATE INDEX idx_leave_balance_emp_year ON leave_balance(employee_id, year);
CREATE INDEX idx_notification_emp_read ON notification(employee_id, is_read);

-- ============================================================================
-- SEED DATA (Matches LeaveMate Prototype Screens)
-- Password for all demo users: Password123!
-- ============================================================================

INSERT INTO leave_type (type_name, default_days, description) VALUES
    ('Sick', 9, 'Medical or illness-related leave'),
    ('Casual', 5, 'Short-notice personal or urgent leave'),
    ('Annual', 16, 'Planned paid annual vacation leave'),
    ('Maternity', 90, 'Maternity and parental care leave');

-- Insert HR Admin & Manager first, then Employees reporting to Mina Shrestha
INSERT INTO employee (full_name, email, password, role, department, join_date, status, manager_id) VALUES
    ('HR Admin', 'hr@company.com', '$2a$10$UB8Cx.baY2J9lwk7aYtBeecwTWombcPPQEC98rAYXv2oFokE78bD2', 'HR', 'Human Resources', '2024-01-10', 'Active', NULL),
    ('Mina Shrestha', 'mina@company.com', '$2a$10$UB8Cx.baY2J9lwk7aYtBeecwTWombcPPQEC98rAYXv2oFokE78bD2', 'Manager', 'Engineering', '2024-03-15', 'Active', 1),
    ('Unish Gautam', 'unish@company.com', '$2a$10$UB8Cx.baY2J9lwk7aYtBeecwTWombcPPQEC98rAYXv2oFokE78bD2', 'Employee', 'Engineering', '2025-01-12', 'Active', 2),
    ('Bikash Thapa', 'bikash@company.com', '$2a$10$UB8Cx.baY2J9lwk7aYtBeecwTWombcPPQEC98rAYXv2oFokE78bD2', 'Employee', 'Engineering', '2025-02-01', 'Active', 2),
    ('Sita Gurung', 'sita@company.com', '$2a$10$UB8Cx.baY2J9lwk7aYtBeecwTWombcPPQEC98rAYXv2oFokE78bD2', 'Employee', 'Engineering', '2025-04-20', 'Active', 2);

-- Initialize 2026 Leave Balances for every employee & leave type
INSERT INTO leave_balance (employee_id, leave_type_id, year, total_days, used_days, remaining_days)
SELECT e.employee_id, lt.leave_type_id, 2026, lt.default_days, 0, lt.default_days
FROM employee e
CROSS JOIN leave_type lt;

-- Seed Sample Leave Requests (Unish: employee_id=3, Bikash: 4, Sita: 5; Mina: 2)
INSERT INTO leave_request (employee_id, leave_type_id, reviewed_by, start_date, end_date, total_days, reason, status, applied_on, reviewed_on) VALUES
    (3, 3, 2, '2026-09-02', '2026-09-05', 4, 'Family trip', 'Approved', '2026-08-20 09:30:00', '2026-08-21 10:15:00'),
    (3, 1, 2, '2026-09-18', '2026-09-18', 1, 'Fever and rest', 'Approved', '2026-09-18 08:00:00', '2026-09-18 08:45:00'),
    (3, 2, NULL, '2026-10-14', '2026-10-15', 2, 'Moving house', 'Pending', '2026-10-05 11:00:00', NULL),
    (3, 1, 2, '2026-08-11', '2026-08-12', 2, 'Migraine', 'Rejected', '2026-08-10 16:20:00', '2026-08-10 18:00:00'),
    (4, 3, NULL, '2026-10-20', '2026-10-24', 5, 'Festival break', 'Pending', '2026-10-06 09:15:00', NULL),
    (5, 1, NULL, '2026-10-08', '2026-10-09', 2, 'Dental surgery', 'Pending', '2026-10-06 10:30:00', NULL);

-- Reflect Unish's approved leaves in leave_balance (Sick: 8 left, Casual: 5 left, Annual: 12 left)
UPDATE leave_balance
SET used_days = 4, remaining_days = total_days - 4
WHERE employee_id = 3 AND leave_type_id = 3 AND year = 2026;

UPDATE leave_balance
SET used_days = 1, remaining_days = total_days - 1
WHERE employee_id = 3 AND leave_type_id = 1 AND year = 2026;

-- Seed Notifications for reviewed leave requests
INSERT INTO notification (employee_id, request_id, message, is_read) VALUES
    (3, 1, 'Your Annual leave request (2026-09-02 to 2026-09-05) was Approved.', FALSE),
    (3, 2, 'Your Sick leave request (2026-09-18 to 2026-09-18) was Approved.', FALSE),
    (3, 4, 'Your Sick leave request (2026-08-11 to 2026-08-12) was Rejected.', TRUE);
