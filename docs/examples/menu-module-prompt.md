# Example prompt — Menu module (copy into Cursor Agent)

Paste everything below the line into Agent chat (with the wrapper from [contract-format.md](../contract-format.md)).

---

## Meta

| Field | Value |
|-------|--------|
| Module | Menu — School Menu Tab |
| Domain | `src/domain/menu` |
| Route mount | `/admin/menu` → full base `POST /v1/admin/menu/...` |
| Reference module | Existing `src/domain/menu` (extend; do not duplicate routes) |
| Auth | Yes on all endpoints below (standard menu middleware chain) |

---

## Database

No new tables for this contract batch (uses existing `menu`, products, school mappings). If agent finds missing columns, stop and ask.

---

## API contract

### 1. Menu Search List In School Menu Tab

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/menu/menuSerachListInSchool` |
| Auth | Yes |

**Request**

```json
{
  "school_unique_id": "SCH0001",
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
      "count": 2,
      "rows": [
        {
          "menu_unique_id": "MN0002",
          "menu_name": "Chips"
        },
        {
          "menu_unique_id": "MN0004",
          "menu_name": "Matoke"
        }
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
```

**Business rules**

- Filter menus for given `school_unique_id`.
- Pagination: `first`, `rows`; search: `globalfilter` on menu fields per existing menu list patterns.

---

### 2. Details School — product list in search

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/menu/productListInSearch` |
| Auth | Yes |

**Request**

```json
{
  "menu_unique_id": "MN0001",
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
      "count": 2,
      "rows": [
        {
          "product_unique_id": "PRD0002",
          "product_name": "Chips",
          "product_type": "Snacks"
        },
        {
          "product_unique_id": "PRD0004",
          "product_name": "Matoke",
          "product_type": "Main Course"
        }
      ]
    },
    "status": {
      "msg": "Products fetched successfully",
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

### 3. Menu Update — type 1 (menu fields)

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/menu/update` |
| Auth | Yes |

**Request**

```json
{
  "menu_unique_id": "MN0001",
  "product_unique_id": "PRD0004",
  "type": 1,
  "menu_name": "Veg Special Men",
  "billing_menu_name": "Invoice - Summer Special Men",
  "menu_price": 80,
  "billing_price": 90,
  "status": true,
  "default": true
}
```

**Success response**

```json
{
  "response": {
    "data": {
      "menu_unique_id": "MN0001",
      "menu_name": "Veg Special Men",
      "billing_menu_name": "Invoice - Summer Special Men",
      "menu_price": 80,
      "billing_price": 90,
      "status": true,
      "default": true
    },
    "status": {
      "msg": "Menu updated successfully.",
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

### 4. Menu Update — type 2 (attach product)

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/menu/update` |
| Auth | Yes |

**Request**

```json
{
  "menu_unique_id": "MN0001",
  "product_unique_id": "PRD0004",
  "type": 2
}
```

**Success response**

```json
{
  "response": {
    "data": {},
    "status": {
      "msg": "Products attached successfully",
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

- Same route as type 1; branch on `type`: `1` = update menu fields, `2` = attach product to menu.

---

### 5. Product Detach from Menu

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/menu/detachProductFromMenu` |
| Auth | Yes |

**Request**

```json
{
  "menu_unique_id": "MN0001",
  "product_unique_id": "PRD0004"
}
```

**Success response**

```json
{
  "response": {
    "data": {},
    "status": {
      "msg": "Product detached with menu successfully",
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

### 6. Product List for Default Orders

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/menu/productsListForDefaultOrders` |
| Auth | Yes |

**Request**

```json
{
  "menu_unique_id": "MN0004"
}
```

**Success response**

```json
{
  "response": {
    "data": {
      "defaultOrdersProductList": [
        {
          "product_types_id": "1",
          "product_type_name": "product type 1",
          "products": [
            {
              "product_id": "2",
              "product_unique_id": "PRD0002",
              "product_name": "Apple"
            }
          ]
        }
      ]
    },
    "status": {
      "msg": "Product list for default orders fetched successfully.",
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

### 7. Update Default Orders

| Field | Value |
|-------|--------|
| URL | `POST /v1/admin/menu/updateDefaultOrders` |
| Auth | Yes |

**Request**

```json
{
  "menu_unique_id": "MN0004",
  "default_day_1": [
    {
      "default_mapping_id": "1",
      "default_butter": false,
      "product_type_id_1": "1",
      "product_id_1": "9",
      "product_type_id_2": "2",
      "product_id_2": "0",
      "product_type_id_3": "3",
      "product_id_3": "0",
      "product_type_id_4": "4",
      "product_id_4": "0",
      "product_type_id_5": "5",
      "product_id_5": "0"
    }
  ]
}
```

**Success response**

```json
{
  "response": {
    "data": {
      "menu_unique_id": "MN0004"
    },
    "status": {
      "msg": "Menu default orders updated successfully.",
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

- If any product type is selected for a day, all parameters in that array object are required.
- `default_mapping_id`: `"0"` = not mapped; `> 0` = existing mapping.
- `product_type_id_X` and `product_id_X` must appear together; `product_type_id_X` not empty and > 0; `product_id_X` = `"0"` when no product for that slot.

---

## Agent tasks

1. Compare contract to existing `src/domain/menu` — implement or fix gaps only.
2. Keep request field names exactly (`globalfilter`, `menuSerachListInSchool` spelling).
3. Keep response `data` keys exactly (`count` vs `total_records` as per contract).
4. Add/update middleware, service, controller, routes, tests.
5. Run `npm run build` and `npm test`.

## Reusable senior prompt footer

Add this block to the top-level instruction when asking Cursor Agent to implement any module:

```md
Before coding:
1) Confirm domain existence and list files to create/update.
2) Confirm all ambiguous enums/ID formats; if unclear, stop and ask once.
3) Confirm non-negotiables: response key casing, ID format, and filters/status meaning.

Done criteria:
- npm run build && npm test pass
- Auth middleware chain matches sibling protected routes
- Response keys match contract exactly
- Final report includes changed files, assumptions, risks, and verification output
```

## Out of scope

- Renaming routes for typos (`menuSerachListInSchool`) unless product owner approves.
