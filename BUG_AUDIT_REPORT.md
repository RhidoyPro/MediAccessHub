# MediAccessHub Bug Audit Report

**Date:** February 20, 2026  
**Scope:** Full codebase audit (backend + frontend)

---

## Summary

A thorough bug check was performed across the MediAccessHub codebase. Several bugs were identified and fixed. Remaining items are documented for future consideration.

---

## Fixed Issues

### 1. **authController.js — Null reference in changePassword**

**Severity:** High  
**Issue:** If a user was deleted between token issuance and the change-password request, `User.findById` returns `null`, and `user.comparePassword()` would throw a TypeError.

**Fix:** Added a null check before calling `comparePassword`. Returns 404 with a clear message if the user is not found.

---

### 2. **doctorController.js — Unsafe medical record update (mass assignment)**

**Severity:** High (security)  
**Issue:** `updateMedicalRecord` used `Object.keys(updateData).forEach(key => record[key] = updateData[key])`, allowing clients to overwrite any field including `doctor`, `patient`, or `_id`.

**Fix:** Replaced with an `allowedUpdates` whitelist so only safe fields (recordType, title, description, symptoms, diagnosis, treatment, medications, labResults, followUp*, status, notes, prescription) can be updated.

---

### 3. **scheduleController.js — Missing schedule ownership checks**

**Severity:** High (security)  
**Issue:** `getScheduleById`, `updateSchedule`, `deleteSchedule`, and `updateScheduleStatus` did not verify that the schedule belonged to the requesting doctor. Any doctor could read, update, or delete another doctor's schedules.

**Fix:** Added ownership checks so that doctors can only access their own schedules. Admins retain full access.

---

### 4. **doctorController.js — Pagination vulnerability**

**Severity:** Medium  
**Issue:** `limit` and `page` from query strings were used without sanitization. Invalid values (e.g. `limit=0`, `limit=999999`, `page=-1`) could cause odd behavior or performance issues.

**Fix:** Parsed and clamped values: limit between 1–100, page ≥ 1.

---

### 5. **Frontend — Null/undefined when patient/doctor is missing**

**Severity:** Medium  
**Issue:** `appointment.patient` and `record.patient` were accessed without optional chaining. If a referenced user was deleted and `populate` returned null, the UI would crash.

**Fix:** Added optional chaining (`?.`) for all `patient` and `doctor` access in DoctorDashboard and MedicalRecordsManagement. Added `filter(Boolean)` for patient ID aggregations.

---

## Known Issues (Not Fixed — Recommendations)

### 1. **appointmentController.js — Double-booking race condition**

**Severity:** Medium  
**Location:** `createAppointment`  
**Issue:** Two patients can book the same slot if requests occur at nearly the same time. The flow (check availability → create appointment → update schedule) is not atomic.

**Recommendation:** Use MongoDB transactions, or implement an atomic “find slot and increment” pattern (e.g. `findOneAndUpdate` with a condition on `currentPatients < maxPatients`).

---

### 2. **doctorController.js — createMedicalRecord schema mismatch**

**Severity:** Low (likely dead code)  
**Location:** `createMedicalRecord`  
**Issue:** This endpoint passes a reduced set of fields (diagnosis, notes, symptoms, prescription) while the MedicalRecord model requires `title`, `description`, and `recordType`. The endpoint would fail validation when used.

**Recommendation:** Either update the controller to send required fields or remove the endpoint if it is not used (the frontend uses `/records` for creation).

---

### 3. **Express error middleware and async errors**

**Severity:** Low  
**Issue:** The global error handler only catches errors passed via `next(err)`. Some async routes may throw without calling `next`, leading to unhandled rejections in Express 4.

**Recommendation:** Use `express-async-handler` (or similar) on all async route handlers, or ensure all controllers call `next(err)` in `catch` blocks.

---

### 4. **server.js — Route order and health check**

**Severity:** Low  
**Issue:** The health check route `/api/health` is defined after route mounting. If a catch-all or wildcard route is added, it could intercept `/api/health` if defined earlier.

**Recommendation:** Define `/api/health` before other API routes for clarity and predictability.

---

## Files Modified

| File | Changes |
|------|---------|
| `app/backend/controllers/authController.js` | Null check in `changePassword` |
| `app/backend/controllers/doctorController.js` | Whitelist for `updateMedicalRecord`; pagination sanitization |
| `app/backend/controllers/scheduleController.js` | Ownership checks in get/update/delete/status |
| `app/frontend/src/pages/DoctorDashboard.tsx` | Optional chaining for patient/doctor access |
| `app/frontend/src/pages/MedicalRecordsManagement.tsx` | Optional chaining for patient access |

---

## Verification

After applying these changes:

1. Run the backend: `cd app/backend && npm run dev`
2. Run the frontend: `cd app/frontend && npm start`
3. Test doctor flows: login as doctor, manage appointments, update records, manage schedules
4. Confirm a doctor cannot access another doctor’s schedules
5. Confirm change password works for valid users and fails gracefully for missing users
