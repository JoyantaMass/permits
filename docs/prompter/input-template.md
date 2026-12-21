# Prompter input — copy, fill, paste into Cursor

```
Use skill generate-api-prompt. Output only the ready-made implementation prompt.

=== API (one row from contract) ===

API_NAME:
URL:
METHOD: POST
AUTH: Yes

REQUEST_JSON:
(paste exact JSON)

RESPONSE_JSON:
(paste exact success response)

BUSINESS_RULES:
- 
- 

ERROR_CASES: (optional)
- 

=== MODULE ===

DOMAIN: menu
REFERENCE_MODULE: menu
ROUTE_MOUNT: /admin/menu

=== DATABASE (optional — omit if no DB change) ===

TABLE: 
| Column | Type | Nullable | FK | Required | Description |
|--------|------|----------|-----|----------|-------------|
| | | | | | |

SQL_FILE: database/xxx.sql (or none)

=== SCOPE ===

IN_SCOPE: implement this endpoint only
OUT_OF_SCOPE:

=== END ===
```

## Filled example (Menu search)

```
Use skill generate-api-prompt. Output only the ready-made implementation prompt.

=== API ===

API_NAME: Menu Search List In School Menu Tab
URL: base_url/v1/admin/menu/menuSerachListInSchool
METHOD: POST
AUTH: Yes

REQUEST_JSON:
{
  "school_unique_id": "SCH0001",
  "first": 0,
  "rows": 10,
  "globalfilter": ""
}

RESPONSE_JSON:
{
  "response": {
    "data": {
      "count": 2,
      "rows": [
        { "menu_unique_id": "MN0002", "menu_name": "Chips" }
      ]
    },
    "status": {
      "msg": "Menus fetched successfully",
      "action_status": true
    },
    "publish": {
      "version": "1.0.0",
      "developer": "www.massoftind.com"
    }
  }
}

BUSINESS_RULES:
- Filter by school_unique_id
- Pagination first/rows, search globalfilter

=== MODULE ===

DOMAIN: menu
REFERENCE_MODULE: menu
ROUTE_MOUNT: /admin/menu

=== DATABASE ===

(none)

=== END ===
```
