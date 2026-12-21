# Example prompt — products_supplier_mapping (new table / APIs)

Use this pattern when your spec is mainly a **DB dictionary** plus APIs you define. Copy into Cursor Agent.

---

## Meta

| Field | Value |
|-------|--------|
| Module | Product–Supplier mapping |
| Domain | `src/domain/product` (or new `supplier` if team prefers) |
| Route mount | `/admin/product` (suggest; confirm with team) |
| Reference module | `product` suppliers (`suppliers_master`, `addUpdateSupplier`) + product list patterns |
| Auth | Yes on all endpoints |

---

## Database dictionary

### Table: `products_supplier_mapping`

| Column | Type | Nullable | FK | Required | Description |
|--------|------|----------|-----|----------|-------------|
| products_supplier_map_id | BIGSERIAL | NO | — | YES | Primary key |
| fk_supplier_id | BIGINT | NO | suppliers_master(supplier_id) | NO | Supplier id |
| fk_product_id | BIGINT | NO | products(product_id) | NO | Product id |
| created_at | TIMESTAMP | NO | — | NO | Created timestamp |
| updated_at | TIMESTAMP | YES | — | YES | Updated timestamp |

**Constraints**

- Unique pair `(fk_supplier_id, fk_product_id)` — one mapping per product–supplier pair.
- Index on `fk_product_id` for “suppliers for product” lists.
- Index on `fk_supplier_id` for “products for supplier” lists.

**SQL**

- Add `database/products_supplier_mapping.sql` with CREATE TABLE + indexes.

---

## API contract (define with product owner — fill before send)

> Replace paths/names if your spreadsheet uses different labels. Keep POST + auth pattern.

### 1. Attach supplier to product

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/product/attachSupplierToProduct` |
| Auth | Yes |

**Request**

```json
{
  "product_unique_id": "PRD0001",
  "supplier_unique_id": "SU0001"
}
```

**Success response**

```json
{
  "response": {
    "data": {
      "products_supplier_map_id": 1
    },
    "status": {
      "msg": "Supplier attached to product successfully.",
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

- Reject if mapping already exists (duplicate pair).
- Reject if product or supplier not found / inactive.

---

### 2. Detach supplier from product

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/product/detachSupplierFromProduct` |
| Auth | Yes |

**Request**

```json
{
  "product_unique_id": "PRD0001",
  "supplier_unique_id": "SU0001"
}
```

**Success response**

```json
{
  "response": {
    "data": {},
    "status": {
      "msg": "Supplier detached from product successfully.",
      "action_status": true
    },
    "publish": {
      "version": "1.0.0",
      "developer": "www.massoftind.com"
    }
  }
}
```

---

### 3. List suppliers for product

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/product/supplierListForProduct` |
| Auth | Yes |

**Request**

```json
{
  "product_unique_id": "PRD0001",
  "first": 0,
  "rows": 10,
  "globalfilter": ""
}
```

**Success response**

```json
{
  "response": {
    "data": {
      "count": 1,
      "rows": [
        {
          "supplier_unique_id": "SU0001",
          "name": "Acme Foods",
          "email": "hello@acme.com"
        }
      ]
    },
    "status": {
      "msg": "Suppliers fetched successfully.",
      "action_status": true
    },
    "publish": {
      "version": "1.0.0",
      "developer": "www.massoftind.com"
    }
  }
}
```

---

## Agent tasks

1. Create Sequelize model `products_supplier_mapping` extending `src/model.ts`.
2. Implement APIs above (or only those marked “in scope” below).
3. Wire routes in `product_route.ts` + validation in `product_middleware.ts`.
4. Service tests with mocked model (pattern: `product_service.supplier.test.ts`).
5. `npm run build` && `npm test`.

## In scope (check one)

- [ ] DB + model only
- [ ] All 3 APIs above
- [ ] APIs: ___ (list numbers)

## Open questions

- Final URL names if different from spreadsheet?
- Soft delete on mapping or hard delete?
