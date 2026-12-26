ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "sale_price" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "moves" ADD COLUMN IF NOT EXISTS "total" integer, ADD COLUMN IF NOT EXISTS "unit_cost" integer, ADD COLUMN IF NOT EXISTS "balance_after" numeric, ADD COLUMN IF NOT EXISTS "product_name" text;
--> statement-breakpoint
UPDATE "moves" m SET "total" = round(m."unit_price" * m."quantity"), "unit_cost" = m."unit_price", "product_name" = p."name" FROM "products" p WHERE p."id" = m."product_id" AND m."total" IS NULL;
