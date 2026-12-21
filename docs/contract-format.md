# API contract format (your spreadsheet style)

Use this structure when pasting specs into Cursor. One **module** = one prompt file (or one chat), with all endpoints and DB tables for that feature.

## Contract table columns

| Column | Meaning | Example |
|--------|---------|---------|
| **API name** | Human label | Menu Search List In School Menu Tab |
| **URL** | Path after `base_url` (no trailing slash issues) | `v1/admin/menu/menuSerachListInSchool` |
| **Method** | Almost always `POST` | POST |
| **Auth** | Token + permission required | Yes |
| **Request** | JSON body (exact field names) | `{ "school_unique_id": "SCH0001", ... }` |
| **Response** | Full success `response` object | `{ "response": { "data": {...}, "status": {...}, "publish": {...} } }` |

Notes:

- Paths are under **`/v1`** in code (`src/app.ts` mounts `app_route` at `/v1`).
- List APIs often use `first`, `rows`, `globalfilter` (casing may vary — match contract exactly).
- List `data` may use `count` + `rows` (menu) or `total_records` + `rows` (other modules) — **copy the contract**, do not rename.
- `type` on menu update: `1` = menu fields update, `2` = attach product (same path, different behavior).
- `publish.version` / `publish.developer` come from app config via Helpers — do not hardcode in service.

## DB dictionary columns

| Column | Meaning |
|--------|---------|
| **Table** | e.g. `products_supplier_mapping` |
| **Column** | Field name |
| **Type** | PostgreSQL type |
| **Nullable** | YES / NO |
| **FK** | `other_table(column)` |
| **Required** | Business required |
| **Description** | Notes |

Group rows by table. List all tables for the module in one block.

## One prompt per module

| Module type | Prompt file example |
|-------------|---------------------|
| Existing domain, new endpoints | `docs/examples/menu-module-prompt.md` |
| New mapping / master table | `docs/examples/products-supplier-mapping-prompt.md` |
| Generic empty | `docs/templates/api-spec-template.md` |

## Cursor message wrapper (paste at top)

Use the canonical wrapper: [docs/templates/agent-wrapper.md](./templates/agent-wrapper.md)
