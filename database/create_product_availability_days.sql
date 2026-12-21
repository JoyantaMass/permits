-- Run on Postgres (schema `main`). Safe to re-run with IF NOT EXISTS.
CREATE TABLE IF NOT EXISTS main.product_availability_days (
    product_availability_id BIGSERIAL PRIMARY KEY,
    fk_product_id BIGINT NOT NULL REFERENCES main.products (product_id) ON DELETE CASCADE,
    product_availability_days VARCHAR(10) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_product_availability_days_fk_product_id
    ON main.product_availability_days (fk_product_id);
