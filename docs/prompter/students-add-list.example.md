# Prompter example — Students add + list

Use this file when you want Cursor Agent to **generate an implementation prompt** for the Students module. This is the prompter step only; it should not implement code.

Copy the block below into a Cursor Agent chat:

```text
Use skill generate-api-prompt. Output only the ready-made implementation prompt.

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
- Insert into students table.
- Map student_first_name to first_name.
- Map student_last_name to last_name.
- Validate school_id exists in schools table.
- Validate class_id exists in classes table.
- Validate class_id belongs to the given school_id.
- Generate student display id in ST-0001 format and return it as exact response key "Student Id".

ERROR_CASES:
- school_id does not exist -> return bad request message "school not found."
- class_id does not exist -> return bad request message "class not found."
- class_id does not belong to school_id -> return bad request message "class does not belong to this school."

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
          "Student_id": "ST-0009",
          "Students_name": "John Doe",
          "School_name": "Carambola School",
          "class_name": "Grade 1",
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
- Return data.count and data.rows exactly as response shape.
- Join schools table for School_name.
- Join classes table for class_name.
- Build Students_name from first_name + last_name.
- Apply pagination using first and rows.
- Apply globalfilter search across student first name, last name, school name, and class name.
- Apply filters.status using this enum: 0 = all, 1 = active, 2 = inactive.
- Preserve response key casing exactly: Student_id, Students_name, School_name, class_name, status.

ERROR_CASES:
- Invalid first or rows -> validation error.
- Invalid filters.status -> validation error.

=== MODULE ===

DOMAIN: students
REFERENCE_MODULE: school, class
ROUTE_MOUNT: /admin/students

=== DATABASE ===

TABLE: students
| Column | Type | Nullable | FK | Required | Description |
|--------|------|----------|----|----------|-------------|
| id | BIGSERIAL | NO | — | YES | Primary key |
| student_id | BIGINT | YES | — | NO | Numeric sequence used to format ST-0001 display id |
| first_name | TEXT | YES | — | YES | Student first name |
| last_name | TEXT | YES | — | YES | Student last name |
| school_id | BIGINT | NO | schools(school_id) | YES | School foreign key |
| class_id | BIGINT | NO | classes(class_id) | YES | Class foreign key |
| status | BOOLEAN | YES | — | YES | true = active, false = inactive |
| created_at | TIMESTAMP | NO | — | YES | Created timestamp |
| updated_at | TIMESTAMP | YES | — | NO | Updated timestamp |

SQL_FILE: database/students.sql

=== SCOPE ===

IN_SCOPE:
- Create src/domain/students if it does not exist.
- Implement add and list APIs.
- Register /admin/students route in src/app_routing.ts.
- Add database/students.sql.
- Add service and validation tests.
- Run npm run build && npm test.

OUT_OF_SCOPE:
- Update student API.
- Delete/deactivate student API.
- Bulk import students.

=== END ===
```

After Cursor Agent generates the implementation prompt, paste that output into a **new** Agent chat using skill `implement-api-module`.
