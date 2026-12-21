# Backend API conventions

Reference for humans and Cursor Agent. **Ground truth is always existing code**; this doc summarizes stable patterns.

## Stack

- Node.js + TypeScript + Express 5
- Sequelize 6 → PostgreSQL (`schema: 'main'` on many tables)
- Entry: `src/app.ts` → routes at `/v1` via `src/app_routing.ts`

## Request pipeline

1. `common_middleware.decryptFromdata` (app-level) — decrypts body when encryption enabled
2. Per-route middleware (typical protected admin API):

```
validateFormData
→ validateToken
→ <domain>ValidationRule()
→ checkforerrors
→ checkAccessPermission
→ controller
```

Login/public routes omit `validateToken` / `checkAccessPermission` where existing admin login routes do.

## HTTP style

- Prefer **POST** with action path segments: `/add`, `/edit`, `/list`, `/details`, `/addUpdateSupplier`
- Wrong HTTP verb → `methodNotAllowed` on `.all(methodNotAllowed)`

### Route registration

1. Define router in `src/domain/<domain>/routes/*_route.ts`
2. Import in `src/app_routing.ts` and `app.use('<prefix>', <routing>)`
3. Full URL = `/v1` + prefix + route path  
   Example: `app.use('/admin/product', product_routing)` + `.route("/listSuppliers")` → `POST /v1/admin/product/listSuppliers`

## API contract format (spreadsheet / Postman)

Team specs often use: **API name | URL | POST | Auth Yes/No | Request JSON | Response JSON**.

- Document this in [contract-format.md](./contract-format.md).
- Full module examples: [examples/menu-module-prompt.md](./examples/menu-module-prompt.md), [examples/products-supplier-mapping-prompt.md](./examples/products-supplier-mapping-prompt.md).
- Copy-paste wrapper: [templates/agent-wrapper.md](./templates/agent-wrapper.md).

List endpoints may return `data.count` + `data.rows` (menu) or `data.total_records` + `data.rows` (product/supplier) — **use the contract verbatim**, do not normalize field names across modules.

## Response envelope

Success (HTTP 200):

```json
{
  "response": {
    "data": { },
    "status": {
      "msg": "Success message",
      "action_status": true
    },
    "publish": { }
  }
}
```

Failure (HTTP 400 typical):

```json
{
  "response": {
    "data": { },
    "status": {
      "msg": "Error message",
      "action_status": false
    },
    "publish": { }
  }
}
```

Built by `global.Helpers.successStatusBuild` / `badRequestStatusBuild` / etc. in `src/helper/common_helper.ts`.

When `ENCRYPTED_DATA=1`, success `data` may contain `enc_data` with encrypted JSON string.

## Service layer contract

Services return objects consumed by controllers:

```typescript
{
  status: boolean;           // true = success
  status_message: string;
  data_sets: object;         // passed to successStatusBuild as dataset
}
```

Use:

- `global.Helpers.makeSuccessServiceStatus(message, data_sets)`
- `global.Helpers.makeBadServiceStatus(message)`

## Controller contract

- Set `global.logs.logObj.file_name` in `initLog()`
- Log with `apiname_with_trace_id = "<methodName>" + global.Helpers.getTraceID(req.body)`
- On success: `successStatusBuild(res, response_data.data_sets, response_data.status_message)`
- On service failure: `badRequestStatusBuild(res, response_data.status_message)`
- Catch: log stack, return generic bad request message

## List / pagination (common)

Request body fields (see product/category middleware):

| Field | Meaning |
|-------|---------|
| `first` | Offset (non-negative int, required on lists) |
| `rows` | Page size (positive int, required) |
| `globalFilter` / `globalfilter` | Search string (often optional) |
| `status` | Filter active/inactive where applicable |

Service passes `offset` / `limit` to model when `rows > 0`.

Model list methods often use `findAndCountAll` and return `{ total_records, rows }` or project-specific keys — **match reference module**.

## Create / update (unique_id pattern)

Common master-data pattern:

- `supplier_unique_id` / `categories_unique_id` = `"0"` → create (generate ID via `global.Helpers.generateUniqueId`)
- Non-zero / existing ID → update
- Validate uniqueness with `countAllByAny` before insert/update

Copy exact field names from the spec and reference module.

## Sequelize model

- Base: `src/model.ts` — `export class Model` with `addNewRecord`, `updateAnyRecord`, `findByAnyOne`, `deleteByAny`, transactions, etc.
- Domain class `extends Model`, calls `super(name, attributes, options)`
- Options often include: `timestamps: false`, `freezeTableName: true`, `tableName`, `schema: 'main'`
- Custom queries as instance methods on domain model class

## Validation

- `express-validator` in `*Middleware` classes
- Method per endpoint: `addUpdateSupplierValidationRule()`, `listSuppliersValidationRule()`
- Return array of `check(...)` rules

## Testing

- `npm test` runs `src/**/*.test.ts`
- Mock `global` helpers and replace service model instances
- Example: `src/domain/product/service/product_service.supplier.test.ts`

## Database DDL

- Ad-hoc SQL: `database/*.sql`
- Model definitions must match deployed schema

## Domain folder layout

```
src/domain/<name>/
  controller/
  service/
  middleware/
  model/          # or models/ in common domain
  routes/         # or route/ in common, deeplink
  interface/      # optional
```

## Golden references

| Feature type | Reference |
|--------------|-----------|
| Supplier master (add/list, tests) | `src/domain/product` |
| Category list | `src/domain/category` |
| School admin | `src/domain/school` |

## Agent workflow

1. [AGENTS.md](../AGENTS.md)
2. [.cursor/agents.md](../.cursor/agents.md)
3. Spec: [templates/api-spec-template.md](./templates/api-spec-template.md)
4. Skill: [.cursor/skills/implement-api-module/SKILL.md](../.cursor/skills/implement-api-module/SKILL.md)
