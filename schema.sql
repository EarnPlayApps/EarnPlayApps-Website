CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY,
 product_id TEXT NOT NULL,
 product_name TEXT NOT NULL,
 amount REAL NOT NULL CHECK(amount > 0),
 currency TEXT NOT NULL DEFAULT 'MYR',
 customer_email TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('PENDING','REVIEW','PAID','REJECTED','REFUNDED')),
 transaction_ref TEXT,
 receipt_key TEXT,
 activation_code TEXT UNIQUE,
 redeemed_device_hash TEXT,
 redeemed_at TEXT,
 created_at TEXT NOT NULL,
 updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders(status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(customer_email);

CREATE TABLE IF NOT EXISTS rate_limits (
 key TEXT PRIMARY KEY,
 window_start INTEGER NOT NULL,
 hits INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start);
