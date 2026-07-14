-- Quezada's billing: single-row JSON store (simple + strongly consistent on D1)
CREATE TABLE IF NOT EXISTS store (
  id   INTEGER PRIMARY KEY,
  json TEXT NOT NULL
);
INSERT OR IGNORE INTO store (id, json) VALUES (1,
  '{"clients":[{"id":1,"name":"Hendricus LEENDERS","address":"Koeriboeri 8 |","country":"Aruba"}],"products":[{"id":1,"activity":"Cleaning services","description":"Cleaning Services Vacation rentals","rate":1550}],"invoices":[],"receipts":[],"settings":{"awg_rate":1.78,"next_no":1180,"terms":"Net 7"},"seq":{"c":2,"p":2}}'
);
