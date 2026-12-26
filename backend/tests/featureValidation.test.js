const test = require('node:test');
const assert = require('node:assert/strict');
const directoryController = require('../src/controllers/directoryController');
const hrController = require('../src/controllers/hrController');
const leaveController = require('../src/controllers/leaveController');
const requireProfilePhoto = require('../src/middleware/requireProfilePhoto');
const { hasExpectedSignature } = require('../src/middleware/checkFileSignature');
const errorHandler = require('../src/middleware/errorHandler');

function mockResponse() {
  return {
    statusCode: 200,
    payload: null,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.payload = payload; return this; },
  };
}

test('department create rejects blank names', async () => {
  const res = mockResponse();
  await directoryController.createDepartment({ body: { department_name: ' ' } }, res, assert.fail);
  assert.equal(res.statusCode, 400);
  assert.match(res.payload.message, /Department name/);
});

test('holiday create rejects impossible calendar dates', async () => {
  const res = mockResponse();
  await directoryController.createHoliday({ body: { holiday_name: 'Founders day', holiday_date: '2026-02-30' } }, res, assert.fail);
  assert.equal(res.statusCode, 400);
  assert.match(res.payload.message, /valid YYYY-MM-DD/);
});

test('HR employee edit rejects invalid names before querying the database', async () => {
  const res = mockResponse();
  await hrController.updateEmployee({ params: { id: '7' }, body: { full_name: 'x' } }, res, assert.fail);
  assert.equal(res.statusCode, 400);
  assert.match(res.payload.message, /Full name/);
});

test('leave application rejects missing required fields before querying the database', async () => {
  const res = mockResponse();
  await leaveController.applyForLeave({ body: { leave_type_id: 1 } }, res, assert.fail);
  assert.equal(res.statusCode, 400);
});

test('upload signature checks match JPEG, PNG, and PDF bytes', () => {
  assert.equal(hasExpectedSignature({ mimetype: 'image/jpeg', buffer: Buffer.from([0xff, 0xd8, 0xff]) }), true);
  assert.equal(hasExpectedSignature({ mimetype: 'image/png', buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]) }), true);
  assert.equal(hasExpectedSignature({ mimetype: 'application/pdf', buffer: Buffer.from('%PDF-1.7') }), true);
  assert.equal(hasExpectedSignature({ mimetype: 'application/pdf', buffer: Buffer.from('plain text') }), false);
});

test('employees and managers need a photo while HR does not', () => {
  const check = (user) => {
    const res = mockResponse();
    let nextCalled = false;
    requireProfilePhoto({ user }, res, () => { nextCalled = true; });
    return { res, nextCalled };
  };
  assert.equal(check({ role: 'Employee' }).res.statusCode, 403);
  assert.equal(check({ role: 'Manager', profile_image_filename: 'profile.png' }).nextCalled, true);
  assert.equal(check({ role: 'HR' }).nextCalled, true);
});

test('database schema errors explain the required migration', () => {
  const res = mockResponse();
  errorHandler({ code: '42703' }, {}, res, () => {});
  assert.equal(res.statusCode, 500);
  assert.match(res.payload.message, /db:migrate-enhancements/);
});
