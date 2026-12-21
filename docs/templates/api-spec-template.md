# API specification template

Copy this file per feature (e.g. `docs/specs/my-feature.md`) and fill every section before asking the agent to implement.

---

## Meta

| Field | Value |
|-------|--------|
| Module name | |
| Domain folder | `src/domain/` (e.g. `product`, `school`, new?) |
| Reference module to copy | e.g. `product` suppliers, `category` |
| Route mount prefix | e.g. `/admin/product` (under `/v1`) |

---

## Database

### Table: `<table_name>`

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| | | | | |

**Constraints:** (PK, unique, FK, indexes)

**Schema:** `main` (if applicable)

**SQL file:** `database/<name>.sql` (attach DDL or say "model only")

**Relations:** (FKs, cascade, block delete if children exist)

---

## API 1: `<Action name>`

| | |
|--|--|
| Method | POST |
| Path | `/v1/<prefix>/<path>` |
| Auth | yes / no (middleware like siblings) |

### Request body

```json
{

}
```

### Field rules

| Field | Required | Type | Validation / notes |
|-------|----------|------|-------------------|
| | | | |

### Success response

```json
{
  "response": {
    "data": {},
    "status": {
      "msg": "",
      "action_status": true
    }
  }
}
```

`data_sets` keys returned from service (before encryption):

| Key | Description |
|-----|-------------|
| | |

### Error responses

| Condition | HTTP | msg (approximate) |
|-----------|------|-------------------|
| Validation failed | 400 | |
| Unauthorized | 401 | |
| Duplicate | 400 | |
| Not found | 400 | |

---

## API 2: (repeat per endpoint)

...

---

## List API (if applicable)

### Request

```json
{
  "first": 0,
  "rows": 10,
  "globalFilter": ""
}
```

### Filters / sort

| Field | Behavior |
|-------|----------|
| globalFilter | search columns: |
| status | |

### Response `data_sets`

```json
{
  "total_records": 0,
  "rows": []
}
```

---

## Business logic

1.
2.
3.

## Authorization

- Resource / operation keys for `checkAccessPermission` (if known):
- Or: "same as `<existing endpoint>`"

## Out of scope

-

## Open questions

-

---

## Agent instructions (paste into Cursor)

```
Implement the APIs in this spec.

Follow AGENTS.md, docs/backend-conventions.md, and .cursor/rules/*.
Use skill implement-api-module.
Reference module: <name>

<paste filled sections above>
```
