# Students module — developer prompt (copy into Cursor)

Give this to the developer. **Chat 1:** use skill `generate-api-prompt` (optional polish). **Chat 2:** paste the **Implementation prompt** block with skill `implement-api-module`.

---

## Notes for developer (contract cleanup)

| Item | Contract says | Use in implementation |
|------|----------------|------------------------|
| Add URL spelling | `studnets` | Confirm with BA: keep path or fix to `students` |
| List URL | `students/list` | Different spelling from add — align both to same prefix |
| Add request `school_id` / `class_id` | `4.50` / `4.25` in sheet | Likely wrong sample values — use **BIGINT** FKs matching `school` / `class` tables (e.g. numeric ids), not decimals |
| Add request names | `student_first_name` / `student_last_name` | DB columns are `first_name` / `last_anme` — map in service or align DB column names with product owner |
| Response key | `"Student Id"` (space) | Confirm exact key for client; consider `student_id` / `student_unique_id` pattern like `MN0001` |
| List row keys | `Student_id`, `Students_name` | Mixed casing — match contract exactly if frontend depends on it |
| DOMAIN in sheet | `menu` | **Wrong** — use `students` (new domain) or `school` if students live under school module |

---

## Prompter input (Chat 1 — optional)

```
Use skill generate-api-prompt. Output only the implementation prompt for Cursor.

=== API 1 ===
API_NAME: Students Add
URL: base_url/v1/admin/students/add
METHOD: POST
AUTH: Yes

REQUEST_JSON:
{
  "student_first_name": "John",
  "student_last_name": "Doe",
  "school_id": 1,
  "class_id": 1,
  "status": true
}

RESPONSE_JSON:
{
  "response": {
    "data": {
      "Student Id": "ST-0001"
    },
    "status": {
      "msg": "Student added successfully",
      "action_status": true
    },
    "publish": {
      "version": "1.0.0",
      "developer": "www.massoftind.com"
    }
  }
}

BUSINESS_RULES:
- students table has foreign keys school_id → school table, class_id → class table
- Validate school and class exist before insert
- status: true = active, false = inactive (confirm enum if different)

=== API 2 ===
API_NAME: Students List
URL: base_url/v1/admin/students/list
METHOD: POST
AUTH: Yes

REQUEST_JSON:
{
  "first": 0,
  "rows": 100,
  "filters": {
    "status": "2"
  },
  "globalfilter": ""
}

RESPONSE_JSON:
{
  "response": {
    "data": {
      "count": 9,
      "rows": [
        {
          "Student_id": "MN-0009",
          "Students_name": "Students_name",
          "School_name": "school name",
          "class_name": "class name",
          "status": true
        },
        {
          "Student_id": "MN-00011",
          "Students_name": "Students_name",
          "School_name": "school name",
          "class_name": "class name",
          "status": true
        }
      ]
    },
    "status": {
      "msg": "Student list fetched successfully",
      "action_status": true
    },
    "publish": {
      "version": "1.0.0",
      "developer": "www.massoftind.com"
    }
  }
}

BUSINESS_RULES:
- Pagination: first, rows
- filters.status — confirm meaning of "2" (all / active / inactive)
- globalfilter search across student name and related school/class names if applicable
- Join school and class for School_name, class_name in rows

=== MODULE ===
DOMAIN: students
REFERENCE_MODULE: school
ROUTE_MOUNT: /admin/students

=== DATABASE ===

TABLE: students
| Column | Type | Nullable | FK | Required | Description |
|--------|------|----------|-----|----------|-------------|
| id | BIGSERIAL | NO | — | YES | Primary key |
| student_id | BIGINT | YES | — | NO | Business/student identifier (confirm vs unique string ST-0001) |
| first_name | TEXT | YES | — | NO | First name |
| last_name | TEXT | YES | — | NO | Last name (contract typo: last_anme) |
| school_id | BIGINT | NO | schools(school id) | NO | FK to school |
| class_id | BIGINT | NO | classes(class id) | NO | FK to class |
| status | BOOLEAN | YES | — | NO | Active/Inactive |
| created_at | TIMESTAMP | NO | — | NO | Created timestamp |
| updated_at | TIMESTAMP | YES | — | YES | Updated timestamp |

SQL_FILE: database/students.sql

=== END ===
```

---

## Implementation prompt (Chat 2 — paste into Cursor Agent)

Copy everything inside the box below.

```
Implement all APIs in this module from the contract below.

Use skill: implement-api-module
Follow: AGENTS.md, docs/backend-conventions.md, docs/contract-format.md

Reference module: school (and class patterns under src/domain/class)
Domain: src/domain/students (create if not exists)
Route mount: /admin/students → register in src/app_routing.ts

Before coding:
1. Confirm URL prefix: contract has studnets/add vs students/list — use ONE consistent prefix after BA sign-off
2. Confirm request field names vs DB columns (student_first_name vs first_name)
3. Confirm response keys exactly as frontend expects (Student Id, Student_id, Students_name)
4. List plan: files to create, FK validation, join queries for list

--- SPEC START ---

# Students module

## Meta

| Field | Value |
|-------|--------|
| Module | Students (Add + List) |
| Domain | `src/domain/students` (new) |
| Route mount | `/admin/students` |
| Reference module | `school`, `class` |
| Auth | Yes on both endpoints |

## Assumptions (confirm with product owner)

- Add path: `POST /v1/admin/students/add` (prefer `students` not `studnets`)
- `school_id` and `class_id` in add request are integer BIGINT FKs, not decimals
- `filters.status` value `"2"` — document enum in service (e.g. all/active/inactive)
- `student_id` column vs response `"Student Id": "ST-0001"` — generate human-readable code like other modules (`ST0001`) if pattern exists in `global.Helpers.generateUniqueId`
- Fix DB typo `last_anme` → `last_name` in migration if greenfield

## Database

### Table: `students` (schema: `main` if consistent with school/class)

| Column | Type | Nullable | FK | Notes |
|--------|------|----------|-----|--------|
| id | BIGSERIAL | NO | PK | Primary key |
| student_id | BIGINT | YES | | Optional numeric id; clarify vs unique display id |
| first_name | TEXT | | | Maps from `student_first_name` in API |
| last_name | TEXT | | | Maps from `student_last_name` in API |
| school_id | BIGINT | NO | school table | FK |
| class_id | BIGINT | NO | class table | FK |
| status | BOOLEAN | | | Active/Inactive |
| created_at | TIMESTAMP | NO | | |
| updated_at | TIMESTAMP | YES | | |

**SQL:** `database/students.sql`

**Relations:** FK `school_id`, `class_id`; validate on add/update/list filters

---

## API 1: Students Add

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/students/add` |
| Auth | Yes |

**Request**

```json
{
  "student_first_name": "John",
  "student_last_name": "Doe",
  "school_id": 1,
  "class_id": 1,
  "status": true
}
```

**Success response**

```json
{
  "response": {
    "data": {
      "Student Id": "ST-0001"
    },
    "status": {
      "msg": "Student added successfully",
      "action_status": true
    },
    "publish": {
      "version": "1.0.0",
      "developer": "www.massoftind.com"
    }
  }
}
```

**Business rules**

- Insert into `students` with FK checks for `school_id` and `class_id`
- Return `data` key **exactly** `"Student Id"` if contract is binding for frontend
- Map request fields to DB columns in service layer

---

## API 2: Students List

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/students/list` |
| Auth | Yes |

**Request**

```json
{
  "first": 0,
  "rows": 100,
  "filters": {
    "status": "2"
  },
  "globalfilter": ""
}
```

**Success response**

```json
{
  "response": {
    "data": {
      "count": 9,
      "rows": [
        {
          "Student_id": "MN-0009",
          "Students_name": "Students_name",
          "School_name": "school name",
          "class_name": "class name",
          "status": true
        }
      ]
    },
    "status": {
      "msg": "Student list fetched successfully",
      "action_status": true
    },
    "publish": {
      "version": "1.0.0",
      "developer": "www.massoftind.com"
    }
  }
}
```

**Business rules**

- `data.count` + `data.rows` (not `total_records`)
- Join school/class for `School_name`, `class_name`
- Build `Students_name` from first + last name
- Apply `filters.status` and `globalfilter`
- Pagination: `first`, `rows`

---

## Agent tasks

1. Create domain `src/domain/students` (model, middleware, service, controller, routes) following school/class patterns
2. Register router in `app_routing.ts` at `/admin/students`
3. Standard middleware chain: validateFormData → validateToken → validation → checkforerrors → checkAccessPermission
4. Add `database/students.sql` and Sequelize model
5. Tests for add (success, invalid FK) and list (pagination, filter)
6. `npm run build` && `npm test`
7. PR summary per `.cursor/rules/pr-checklist.mdc`

## Out of scope

- Students update/delete unless specified in a follow-up contract

--- SPEC END ---
```
