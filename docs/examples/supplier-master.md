# Example spec: Supplier Master (implemented reference)

Use this as a filled example when writing new specs. Implementation lives under `src/domain/product`.

## Meta

| Field | Value |
|-------|--------|
| Module name | Supplier Master |
| Domain folder | `product` |
| Reference module | `product` (suppliers) |
| Route mount | `/admin/product` |

## Database

### Table: `suppliers_master`

| Column | Type | Notes |
|--------|------|-------|
| supplier_id | BIGSERIAL PK | |
| supplier_unique_id | VARCHAR(50) UNIQUE | `"0"` = create |
| name | VARCHAR(255) required | |
| email | TEXT | |
| phone | VARCHAR(50) | |
| address | TEXT | |
| contact_person_name | VARCHAR(255) | |
| is_active | BOOLEAN default true | |
| created_at / updated_at | TIMESTAMP | |

## API: Add / Update Supplier

| | |
|--|--|
| POST | `/v1/admin/product/addUpdateSupplier` |
| Auth | yes (standard product middleware chain) |

### Request (illustrative)

```json
{
  "supplier_unique_id": "0",
  "name": "Acme Foods",
  "email": "hello@acme.com",
  "phone": "1234567890",
  "address": "Main Street",
  "contact_person_name": "John",
  "loginDetails": {}
}
```

### Success `data_sets`

```json
{
  "supplier_unique_id": "SU0001"
}
```

### Business rules

- `supplier_unique_id` `"0"` -> create with generated `SU####` id
- Else update existing row
- `name` required; uniqueness rules per service
- Do not deactivate if active products linked (per product spec)

## API: List Suppliers

| | |
|--|--|
| POST | `/v1/admin/product/listSuppliers` |

### Request

```json
{
  "first": 0,
  "rows": 10,
  "globalFilter": "",
  "status": ""
}
```

### Success `data_sets`

```json
{
  "total_records": 100,
  "rows": []
}
```

### List requirements

- Pagination: `first`, `rows`
- Search: `globalFilter` on supplier fields
- Filter by `status`

## Tests

See `src/domain/product/service/product_service.supplier.test.ts`.
