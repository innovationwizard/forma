SET search_path TO forma;

-- Multi-project. Existing rows stay on the oldest project (Santa Elena).
-- Benestare is inserted after that backfill, with presupuesto 0.
-- Santa Elena amounts, dates, and the locked rate are not copied.
-- Apply this in the orion SQL editor before deploying the code that reads project_id.
-- RLS is unchanged. Prisma remains the live gate.

ALTER TABLE "bank_account" ADD COLUMN "project_id" UUID;
ALTER TABLE "budget_execution_partition" ADD COLUMN "project_id" UUID;
ALTER TABLE "budget_category" ADD COLUMN "project_id" UUID;
ALTER TABLE "budget_sub_item" ADD COLUMN "project_id" UUID;
ALTER TABLE "expenditure" ADD COLUMN "project_id" UUID;
ALTER TABLE "rv_units" ADD COLUMN "project_id" UUID;
ALTER TABLE "rv_reservations" ADD COLUMN "project_id" UUID;
ALTER TABLE "rv_freeze_requests" ADD COLUMN "project_id" UUID;
ALTER TABLE "investment_phase" ADD COLUMN "project_id" UUID;
ALTER TABLE "monthly_projection" ADD COLUMN "project_id" UUID;
ALTER TABLE "credit_facility" ADD COLUMN "project_id" UUID;
ALTER TABLE "appraisal" ADD COLUMN "project_id" UUID;
ALTER TABLE "disbursement" ADD COLUMN "project_id" UUID;
ALTER TABLE "cap_adjustment" ADD COLUMN "project_id" UUID;
ALTER TABLE "data_quality_flag" ADD COLUMN "project_id" UUID;
ALTER TABLE "bank_statement_import" ADD COLUMN "project_id" UUID;
ALTER TABLE "bank_transaction" ADD COLUMN "project_id" UUID;
ALTER TABLE "rv_payment" ADD COLUMN "project_id" UUID;
ALTER TABLE "issued_cheque" ADD COLUMN "project_id" UUID;

-- One project exists. Point every current row at it. Totals do not move.
UPDATE "bank_account" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "budget_execution_partition" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "budget_category" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "budget_sub_item" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "expenditure" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "rv_units" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "rv_reservations" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "rv_freeze_requests" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "investment_phase" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "monthly_projection" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "credit_facility" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "appraisal" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "disbursement" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "cap_adjustment" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "data_quality_flag" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "bank_statement_import" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "bank_transaction" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "rv_payment" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;
UPDATE "issued_cheque" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;

ALTER TABLE "bank_account" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "budget_execution_partition" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "budget_category" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "budget_sub_item" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "expenditure" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "rv_units" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "rv_reservations" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "rv_freeze_requests" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "investment_phase" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "monthly_projection" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "credit_facility" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "appraisal" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "disbursement" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "cap_adjustment" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "data_quality_flag" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "bank_statement_import" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "bank_transaction" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "rv_payment" ALTER COLUMN "project_id" SET NOT NULL;
ALTER TABLE "issued_cheque" ALTER COLUMN "project_id" SET NOT NULL;

ALTER TABLE "bank_account" ADD CONSTRAINT "bank_account_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "budget_execution_partition" ADD CONSTRAINT "budget_execution_partition_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "budget_category" ADD CONSTRAINT "budget_category_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "budget_sub_item" ADD CONSTRAINT "budget_sub_item_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "expenditure" ADD CONSTRAINT "expenditure_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rv_units" ADD CONSTRAINT "rv_units_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rv_reservations" ADD CONSTRAINT "rv_reservations_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rv_freeze_requests" ADD CONSTRAINT "rv_freeze_requests_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "investment_phase" ADD CONSTRAINT "investment_phase_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "monthly_projection" ADD CONSTRAINT "monthly_projection_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "credit_facility" ADD CONSTRAINT "credit_facility_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "appraisal" ADD CONSTRAINT "appraisal_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "disbursement" ADD CONSTRAINT "disbursement_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "cap_adjustment" ADD CONSTRAINT "cap_adjustment_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "data_quality_flag" ADD CONSTRAINT "data_quality_flag_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "bank_statement_import" ADD CONSTRAINT "bank_statement_import_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "bank_transaction" ADD CONSTRAINT "bank_transaction_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rv_payment" ADD CONSTRAINT "rv_payment_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "issued_cheque" ADD CONSTRAINT "issued_cheque_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "bank_account_project_id_idx" ON "bank_account"("project_id");
CREATE INDEX "budget_execution_partition_project_id_idx" ON "budget_execution_partition"("project_id");
CREATE INDEX "budget_category_project_id_idx" ON "budget_category"("project_id");
CREATE INDEX "budget_sub_item_project_id_idx" ON "budget_sub_item"("project_id");
CREATE INDEX "expenditure_project_id_idx" ON "expenditure"("project_id");
CREATE INDEX "rv_units_project_id_idx" ON "rv_units"("project_id");
CREATE INDEX "rv_reservations_project_id_idx" ON "rv_reservations"("project_id");
CREATE INDEX "rv_freeze_requests_project_id_idx" ON "rv_freeze_requests"("project_id");
CREATE INDEX "investment_phase_project_id_idx" ON "investment_phase"("project_id");
CREATE INDEX "monthly_projection_project_id_idx" ON "monthly_projection"("project_id");
CREATE INDEX "credit_facility_project_id_idx" ON "credit_facility"("project_id");
CREATE INDEX "appraisal_project_id_idx" ON "appraisal"("project_id");
CREATE INDEX "disbursement_project_id_idx" ON "disbursement"("project_id");
CREATE INDEX "cap_adjustment_project_id_idx" ON "cap_adjustment"("project_id");
CREATE INDEX "data_quality_flag_project_id_idx" ON "data_quality_flag"("project_id");
CREATE INDEX "bank_statement_import_project_id_idx" ON "bank_statement_import"("project_id");
CREATE INDEX "bank_transaction_project_id_idx" ON "bank_transaction"("project_id");
CREATE INDEX "rv_payment_project_id_idx" ON "rv_payment"("project_id");
CREATE INDEX "issued_cheque_project_id_idx" ON "issued_cheque"("project_id");

ALTER TABLE "audit_log" ADD COLUMN "project_id" UUID;
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "audit_log_project_id_idx" ON "audit_log"("project_id");

DROP INDEX "budget_execution_partition_code_key";
CREATE UNIQUE INDEX "budget_execution_partition_project_id_code_key" ON "budget_execution_partition"("project_id", "code");

DROP INDEX "budget_category_code_key";
CREATE UNIQUE INDEX "budget_category_project_id_code_key" ON "budget_category"("project_id", "code");

DROP INDEX "expenditure_source_workbook_ref_key";
CREATE UNIQUE INDEX "expenditure_project_id_source_workbook_ref_key" ON "expenditure"("project_id", "source_workbook_ref");

DROP INDEX "rv_units_name_key";
CREATE UNIQUE INDEX "rv_units_project_id_name_key" ON "rv_units"("project_id", "name");

DROP INDEX "investment_phase_code_key";
CREATE UNIQUE INDEX "investment_phase_project_id_code_key" ON "investment_phase"("project_id", "code");

DROP INDEX "investment_phase_sort_order_key";
CREATE UNIQUE INDEX "investment_phase_project_id_sort_order_key" ON "investment_phase"("project_id", "sort_order");

DROP INDEX "monthly_projection_month_number_key";
CREATE UNIQUE INDEX "monthly_projection_project_id_month_number_key" ON "monthly_projection"("project_id", "month_number");

CREATE UNIQUE INDEX "monthly_projection_project_id_month_date_key" ON "monthly_projection"("project_id", "month_date");

DROP INDEX "bank_statement_import_file_sha256_key";
CREATE UNIQUE INDEX "bank_statement_import_project_id_file_sha256_key" ON "bank_statement_import"("project_id", "file_sha256");

ALTER TABLE "rv_payment" ADD COLUMN "source_ref" TEXT;
CREATE UNIQUE INDEX "rv_payment_project_id_source_ref_key" ON "rv_payment"("project_id", "source_ref");

ALTER TABLE "project" ADD COLUMN "code" TEXT;
CREATE UNIQUE INDEX "project_code_key" ON "project"("code");
ALTER TABLE "project" ALTER COLUMN "locked_exchange_rate" DROP NOT NULL;
ALTER TABLE "project" ALTER COLUMN "start_date" DROP NOT NULL;
ALTER TABLE "project" ALTER COLUMN "projected_end_date" DROP NOT NULL;

ALTER TABLE "rv_units" ADD COLUMN "tower_id" UUID;
ALTER TABLE "rv_units" ADD COLUMN "nivel" INTEGER;
ALTER TABLE "rv_units" ADD COLUMN "numero" TEXT;
ALTER TABLE "rv_units" ADD COLUMN "parqueo" TEXT;
ALTER TABLE "rv_units" ADD COLUMN "nivel_parqueo" TEXT;
ALTER TABLE "rv_units" ADD COLUMN "habitaciones" INTEGER;
ALTER TABLE "rv_units" ADD COLUMN "source_id" TEXT;
ALTER TABLE "rv_units" ADD COLUMN "source_numero" TEXT;
ALTER TABLE "rv_units" ADD COLUMN "source_nivel" INTEGER;
ALTER TABLE "rv_units" ALTER COLUMN "enganche_rate" DROP NOT NULL;
ALTER TABLE "rv_units" ALTER COLUMN "enganche_rate" DROP DEFAULT;
CREATE INDEX "rv_units_tower_id_idx" ON "rv_units"("tower_id");

CREATE TABLE "tower" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "obra_inicio_date" DATE NOT NULL,
    "entrega_date" DATE NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "tower_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "tower_project_id_name_key" ON "tower"("project_id", "name");
CREATE INDEX "tower_project_id_idx" ON "tower"("project_id");
CREATE INDEX "tower_deleted_at_idx" ON "tower"("deleted_at");
ALTER TABLE "tower" ADD CONSTRAINT "tower_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "rv_units" ADD CONSTRAINT "rv_units_tower_id_fkey" FOREIGN KEY ("tower_id") REFERENCES "tower"("id") ON DELETE SET NULL ON UPDATE CASCADE;

INSERT INTO "project" (
    "id", "name", "code", "legal_entity_name", "company", "location", "address",
    "currency_primary", "currency_secondary", "iva_rate", "created_at", "updated_at"
)
SELECT gen_random_uuid(),
    'Benestare',
    'BNT',
    'Inversiones Inmobiliarias Chinautla, S.A.',
    'Benestare',
    '15 avenida final, lote 34-A, Colonia Jocotales, zona 6, municipio de Chinautla, departamento de Guatemala',
    '15 avenida final, lote 34-A, Colonia Jocotales, zona 6, municipio de Chinautla, departamento de Guatemala',
    'GTQ',
    'USD',
    0.12,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM "project" WHERE "code" = 'BNT');

INSERT INTO "budget_execution_partition" ("id", "project_id", "code", "name", "sort_order", "updated_at")
SELECT gen_random_uuid(), b."id", p."code", p."name", p."sort_order", CURRENT_TIMESTAMP
FROM "budget_execution_partition" p
JOIN "project" s ON s."id" = p."project_id"
JOIN "project" b ON b."code" = 'BNT'
WHERE s."id" = (SELECT "id" FROM "project" WHERE "code" IS DISTINCT FROM 'BNT' ORDER BY "created_at" ASC LIMIT 1)
  AND p."deleted_at" IS NULL
ON CONFLICT ("project_id", "code") DO NOTHING;

INSERT INTO "budget_category" (
    "id", "project_id", "partition_id", "code", "name",
    "budget_amount_usd", "budget_percentage", "commission_rate",
    "dashboard_visible", "sort_order", "updated_at"
)
SELECT gen_random_uuid(), b."id", np."id", c."code", c."name",
    0, 0, c."commission_rate", c."dashboard_visible", c."sort_order", CURRENT_TIMESTAMP
FROM "budget_category" c
JOIN "project" s ON s."id" = c."project_id"
JOIN "project" b ON b."code" = 'BNT'
JOIN "budget_execution_partition" op ON op."id" = c."partition_id"
JOIN "budget_execution_partition" np ON np."project_id" = b."id" AND np."code" = op."code"
WHERE s."id" = (SELECT "id" FROM "project" WHERE "code" IS DISTINCT FROM 'BNT' ORDER BY "created_at" ASC LIMIT 1)
  AND c."deleted_at" IS NULL
ON CONFLICT ("project_id", "code") DO NOTHING;

INSERT INTO "tower" ("id", "project_id", "name", "obra_inicio_date", "entrega_date", "updated_at")
SELECT gen_random_uuid(), p."id", v."name", v."obra"::date, v."entrega"::date, CURRENT_TIMESTAMP
FROM "project" p
JOIN (VALUES
    ('A', '2026-03-01', '2027-01-01'),
    ('B', '2026-06-01', '2027-07-01'),
    ('C', '2026-11-01', '2028-01-01'),
    ('D', '2027-04-01', '2028-03-01'),
    ('E', '2027-08-01', '2028-07-01')
) AS v("name", "obra", "entrega") ON TRUE
WHERE p."code" = 'BNT'
ON CONFLICT ("project_id", "name") DO NOTHING;

INSERT INTO "rv_units" (
    "id", "project_id", "tower_id", "name", "nivel", "numero", "type", "area_m2",
    "parqueo", "nivel_parqueo", "habitaciones", "source_id", "source_numero", "source_nivel",
    "enganche_rate", "status", "updated_at"
)
SELECT gen_random_uuid(), p."id", t."id", v."name", v."nivel", v."numero", v."tipo", v."area",
    v."parqueo", v."nivel_parqueo", v."habitaciones", v."source_id", v."source_numero", v."source_nivel",
    NULL, 'AVAILABLE', CURRENT_TIMESTAMP
FROM "project" p
JOIN (VALUES
('C601', 'C', 6, '601', 'B', 47, '265', 'N4', 3, NULL, NULL, NULL),
('C602', 'C', 6, '602', 'C', 47, '264', 'N4', 3, NULL, NULL, NULL),
('C603', 'C', 6, '603', 'C', 47, '239', 'N4', 3, NULL, NULL, NULL),
('C604', 'C', 6, '604', 'B', 47, '238', 'N4', 3, NULL, NULL, NULL),
('C605', 'C', 6, '605', 'A', 34, '237', 'N4', 1, NULL, NULL, NULL),
('C606', 'C', 6, '606', 'A', 34, '236', 'N4', 1, NULL, NULL, NULL),
('C607', 'C', 6, '607', 'B', 47, '235', 'N4', 3, NULL, NULL, NULL),
('C608', 'C', 6, '608', 'C', 47, '234', 'N4', 3, NULL, NULL, NULL),
('C609', 'C', 6, '609', 'C', 47, '233', 'N4', 3, NULL, NULL, NULL),
('C610', 'C', 6, '610', 'B', 47, '232', 'N4', 3, NULL, NULL, NULL),
('C611', 'C', 6, '611', 'A', 34, '231', 'N4', 1, NULL, NULL, NULL),
('C501', 'C', 5, '501', 'B', 47, '200', 'N3', 3, NULL, NULL, NULL),
('C502', 'C', 5, '502', 'C', 47, '201', 'N3', 3, NULL, NULL, NULL),
('C503', 'C', 5, '503', 'C', 47, '202', 'N3', 3, NULL, NULL, NULL),
('C504', 'C', 5, '504', 'B', 47, '183', 'N3', 3, NULL, NULL, NULL),
('C505', 'C', 5, '505', 'A', 34, '182', 'N3', 1, NULL, NULL, NULL),
('C506', 'C', 5, '506', 'A', 34, '181', 'N3', 1, NULL, NULL, NULL),
('C507', 'C', 5, '507', 'B', 47, '180', 'N3', 3, NULL, NULL, NULL),
('C508', 'C', 5, '508', 'C', 47, '179', 'N3', 3, NULL, NULL, NULL),
('C509', 'C', 5, '509', 'C', 47, '178', 'N3', 3, NULL, NULL, NULL),
('C510', 'C', 5, '510', 'B', 47, '177', 'N3', 3, NULL, NULL, NULL),
('C511', 'C', 5, '511', 'A', 34, '176', 'N3', 1, NULL, NULL, NULL),
('C401', 'C', 4, '401', 'B', 47, '126', 'N2', 3, NULL, NULL, NULL),
('C402', 'C', 4, '402', 'C', 47, '125', 'N2', 3, NULL, NULL, NULL),
('C403', 'C', 4, '403', 'C', 47, '190', 'N3', 3, NULL, NULL, NULL),
('C404', 'C', 4, '404', 'B', 47, '189', 'N3', 3, NULL, NULL, NULL),
('C405', 'C', 4, '405', 'A', 34, '188', 'N3', 1, NULL, NULL, NULL),
('C406', 'C', 4, '406', 'A', 34, '187', 'N3', 1, NULL, NULL, NULL),
('C407', 'C', 4, '407', 'B', 47, '186', 'N3', 3, NULL, NULL, NULL),
('C408', 'C', 4, '408', 'C', 47, '185', 'N3', 3, NULL, NULL, NULL),
('C409', 'C', 4, '409', 'C', 47, '184', 'N3', 3, NULL, NULL, NULL),
('C410', 'C', 4, '410', 'B', 47, '198', 'N3', 3, NULL, NULL, NULL),
('C411', 'C', 4, '411', 'A', 34, '199', 'N3', 1, NULL, NULL, NULL),
('C301', 'C', 3, '301', 'B', 47, '114', 'N2', 3, NULL, NULL, NULL),
('C302', 'C', 3, '302', 'C', 47, '115', 'N2', 3, NULL, NULL, NULL),
('C303', 'C', 3, '303', 'C', 47, '116', 'N2', 3, NULL, NULL, NULL),
('C304', 'C', 3, '304', 'B', 47, '117', 'N2', 3, NULL, NULL, NULL),
('C305', 'C', 3, '305', 'A', 34, '118', 'N2', 1, NULL, NULL, NULL),
('C306', 'C', 3, '306', 'A', 34, '119', 'N2', 1, NULL, NULL, NULL),
('C307', 'C', 3, '307', 'B', 47, '120', 'N2', 3, NULL, NULL, NULL),
('C308', 'C', 3, '308', 'C', 47, '130', 'N2', 3, NULL, NULL, NULL),
('C309', 'C', 3, '309', 'C', 47, '129', 'N2', 3, NULL, NULL, NULL),
('C310', 'C', 3, '310', 'B', 47, '128', 'N2', 3, NULL, NULL, NULL),
('C311', 'C', 3, '311', 'A', 34, '127', 'N2', 1, NULL, NULL, NULL),
('C201', 'C', 2, '201', 'B', 47, '113', 'N2', 3, NULL, NULL, NULL),
('C202', 'C', 2, '202', 'C', 47, '112', 'N2', 3, NULL, NULL, NULL),
('C203', 'C', 2, '203', 'C', 47, '111', 'N2', 3, NULL, NULL, NULL),
('C204', 'C', 2, '204', 'B', 47, '110', 'N2', 3, NULL, NULL, NULL),
('C205', 'C', 2, '205', 'A', 34, '109', 'N2', 1, NULL, NULL, NULL),
('C206', 'C', 2, '206', 'A', 34, '108', 'N2', 1, NULL, NULL, NULL),
('C207', 'C', 2, '207', 'B', 47, '107', 'N2', 3, NULL, NULL, NULL),
('C208', 'C', 2, '208', 'C', 47, '121', 'N2', 3, NULL, NULL, NULL),
('C209', 'C', 2, '209', 'C', 47, '122', 'N2', 3, NULL, NULL, NULL),
('C210', 'C', 2, '210', 'B', 47, '123', 'N2', 3, NULL, NULL, NULL),
('C211', 'C', 2, '211', 'A', 34, '124', 'N2', 1, NULL, NULL, NULL),
('C101', 'C', 1, '101', 'B', 47, '36', 'N1', 3, NULL, NULL, NULL),
('C102', 'C', 1, '102', 'C', 47, '35', 'N1', 3, NULL, NULL, NULL),
('C103', 'C', 1, '103', 'C', 47, '34', 'N1', 3, NULL, NULL, NULL),
('C104', 'C', 1, '104', 'B', 47, '33', 'N1', 3, NULL, NULL, NULL),
('C105', 'C', 1, '105', 'A', 34, '32', 'N1', 1, NULL, NULL, NULL),
('C106', 'C', 1, '106', 'A', 34, '31', 'N1', 1, NULL, NULL, NULL),
('C107', 'C', 1, '107', 'B', 47, '30', 'N1', 3, NULL, NULL, NULL),
('C108', 'C', 1, '108', 'C', 47, '44', 'N1', 3, NULL, NULL, NULL),
('C109', 'C', 1, '109', 'C', 47, '45', 'N1', 3, NULL, NULL, NULL),
('C110', 'C', 1, '110', 'B', 47, '46', 'N1', 3, NULL, NULL, NULL),
('C111', 'C', 1, '111', 'A', 34, '47', 'N1', 1, NULL, NULL, NULL),
('B601', 'B', 6, '601', 'B', 47, '279', 'N4', 3, NULL, NULL, NULL),
('B602', 'B', 6, '602', 'B', 47, '280', 'N4', 3, NULL, NULL, NULL),
('B603', 'B', 6, '603', 'C', 47, '281', 'N4', 3, NULL, NULL, NULL),
('B604', 'B', 6, '604', 'C', 47, '282', 'N4', 3, NULL, NULL, NULL),
('B605', 'B', 6, '605', 'B', 47, '283', 'N4', 3, NULL, NULL, NULL),
('B606', 'B', 6, '606', 'B', 47, '284', 'N4', 3, NULL, NULL, NULL),
('B607', 'B', 6, '607', 'A', 34, '285', 'N4', 1, NULL, NULL, NULL),
('B608', 'B', 6, '608', 'B', 47, '263', 'N4', 3, NULL, NULL, NULL),
('B609', 'B', 6, '609', 'B', 47, '262', 'N4', 3, NULL, NULL, NULL),
('B610', 'B', 6, '610', 'C', 47, '261', 'N4', 3, NULL, NULL, NULL),
('B611', 'B', 6, '611', 'C', 47, '260', 'N4', 3, NULL, NULL, NULL),
('B612', 'B', 6, '612', 'B', 47, '259', 'N4', 3, NULL, NULL, NULL),
('B613', 'B', 6, '613', 'B', 47, '258', 'N4', 3, NULL, NULL, NULL),
('B501', 'B', 5, '501', 'B', 47, '266', 'N4', 3, NULL, NULL, NULL),
('B502', 'B', 5, '502', 'B', 47, '267', 'N4', 3, NULL, NULL, NULL),
('B503', 'B', 5, '503', 'C', 47, '268', 'N4', 3, NULL, NULL, NULL),
('B504', 'B', 5, '504', 'C', 47, '269', 'N4', 3, NULL, NULL, NULL),
('B505', 'B', 5, '505', 'B', 47, '270', 'N4', 3, NULL, NULL, NULL),
('B506', 'B', 5, '506', 'B', 47, '271', 'N4', 3, NULL, NULL, NULL),
('B507', 'B', 5, '507', 'A', 34, '272', 'N4', 1, NULL, NULL, NULL),
('B508', 'B', 5, '508', 'B', 47, '277', 'N4', 3, NULL, NULL, NULL),
('B509', 'B', 5, '509', 'B', 47, '276', 'N4', 3, NULL, NULL, NULL),
('B510', 'B', 5, '510', 'C', 47, '275', 'N4', 3, NULL, NULL, NULL),
('B511', 'B', 5, '511', 'C', 47, '274', 'N4', 3, NULL, NULL, NULL),
('B512', 'B', 5, '512', 'B', 47, '273', 'N4', 3, NULL, NULL, NULL),
('B513', 'B', 5, '513', 'B', 47, '278', 'N4', 3, NULL, NULL, NULL),
('B401', 'B', 4, '401', 'B', 47, '208', 'N3', 3, NULL, NULL, NULL),
('B402', 'B', 4, '402', 'B', 47, '203', 'N3', 3, NULL, NULL, NULL),
('B403', 'B', 4, '403', 'C', 47, '204', 'N3', 3, NULL, NULL, NULL),
('B404', 'B', 4, '404', 'C', 47, '205', 'N3', 3, NULL, NULL, NULL),
('B405', 'B', 4, '405', 'B', 47, '206', 'N3', 3, NULL, NULL, NULL),
('B406', 'B', 4, '406', 'B', 47, '207', 'N3', 3, NULL, NULL, NULL),
('B407', 'B', 4, '407', 'A', 34, '197', 'N3', 1, NULL, NULL, NULL),
('B408', 'B', 4, '408', 'B', 47, '196', 'N3', 3, NULL, NULL, NULL),
('B409', 'B', 4, '409', 'B', 47, '195', 'N3', 3, NULL, NULL, NULL),
('B410', 'B', 4, '410', 'C', 47, '194', 'N3', 3, NULL, NULL, NULL),
('B411', 'B', 4, '411', 'C', 47, '193', 'N3', 3, NULL, NULL, NULL),
('B412', 'B', 4, '412', 'B', 47, '192', 'N3', 3, NULL, NULL, NULL),
('B413', 'B', 4, '413', 'B', 47, '191', 'N3', 3, NULL, NULL, NULL),
('B301', 'B', 3, '301', 'B', 47, '131', 'N2', 3, NULL, NULL, NULL),
('B302', 'B', 3, '302', 'B', 47, '106', 'N2', 3, NULL, NULL, NULL),
('B303', 'B', 3, '303', 'C', 47, '105', 'N2', 3, NULL, NULL, NULL),
('B304', 'B', 3, '304', 'C', 47, '104', 'N2', 3, NULL, NULL, NULL),
('B305', 'B', 3, '305', 'B', 47, '103', 'N2', 3, NULL, NULL, NULL),
('B306', 'B', 3, '306', 'B', 47, '102', 'N2', 3, NULL, NULL, NULL),
('B307', 'B', 3, '307', 'A', 34, '101', 'N2', 1, NULL, NULL, NULL),
('B308', 'B', 3, '308', 'B', 47, '214', 'N3', 3, NULL, NULL, NULL),
('B309', 'B', 3, '309', 'B', 47, '213', 'N3', 3, NULL, NULL, NULL),
('B310', 'B', 3, '310', 'C', 47, '212', 'N3', 3, NULL, NULL, NULL),
('B311', 'B', 3, '311', 'C', 47, '211', 'N3', 3, NULL, NULL, NULL),
('B312', 'B', 3, '312', 'B', 47, '210', 'N3', 3, NULL, NULL, NULL),
('B313', 'B', 3, '313', 'B', 47, '209', 'N3', 3, NULL, NULL, NULL),
('B201', 'B', 2, '201', 'B', 47, '54', 'N1', 3, NULL, NULL, NULL),
('B202', 'B', 2, '202', 'B', 47, '55', 'N1', 3, NULL, NULL, NULL),
('B203', 'B', 2, '203', 'C', 47, '56', 'N1', 3, NULL, NULL, NULL),
('B204', 'B', 2, '204', 'C', 47, '57', 'N1', 3, NULL, NULL, NULL),
('B205', 'B', 2, '205', 'B', 47, '58', 'N1', 3, NULL, NULL, NULL),
('B206', 'B', 2, '206', 'B', 47, '59', 'N1', 3, NULL, NULL, NULL),
('B207', 'B', 2, '207', 'A', 34, '60', 'N1', 1, NULL, NULL, NULL),
('B208', 'B', 2, '208', 'B', 47, '137', 'N2', 3, NULL, NULL, NULL),
('B209', 'B', 2, '209', 'B', 47, '136', 'N2', 3, NULL, NULL, NULL),
('B210', 'B', 2, '210', 'C', 47, '135', 'N2', 3, NULL, NULL, NULL),
('B211', 'B', 2, '211', 'C', 47, '134', 'N2', 3, NULL, NULL, NULL),
('B212', 'B', 2, '212', 'B', 47, '133', 'N2', 3, NULL, NULL, NULL),
('B213', 'B', 2, '213', 'B', 47, '132', 'N2', 3, NULL, NULL, NULL),
('B101', 'B', 1, '101', 'B', 47, '37', 'N1', 3, NULL, NULL, NULL),
('B102', 'B', 1, '102', 'B', 47, '38', 'N1', 3, NULL, NULL, NULL),
('B103', 'B', 1, '103', 'C', 47, '39', 'N1', 3, NULL, NULL, NULL),
('B104', 'B', 1, '104', 'C', 47, '40', 'N1', 3, NULL, NULL, NULL),
('B105', 'B', 1, '105', 'B', 47, '41', 'N1', 3, NULL, NULL, NULL),
('B106', 'B', 1, '106', 'B', 47, '42', 'N1', 3, NULL, NULL, NULL),
('B107', 'B', 1, '107', 'A', 34, '43', 'N1', 1, NULL, NULL, NULL),
('B108', 'B', 1, '108', 'B', 47, '53', 'N1', 3, NULL, NULL, NULL),
('B109', 'B', 1, '109', 'B', 47, '52', 'N1', 3, NULL, NULL, NULL),
('B110', 'B', 1, '110', 'C', 47, '51', 'N1', 3, NULL, NULL, NULL),
('B111', 'B', 1, '111', 'C', 47, '50', 'N1', 3, NULL, NULL, NULL),
('B112', 'B', 1, '112', 'B', 47, '49', 'N1', 3, NULL, NULL, NULL),
('B113', 'B', 1, '113', 'B', 47, '29', 'N1', 3, NULL, NULL, NULL),
('A601', 'A', 6, '601', 'B', 47, '241', 'N4', 3, NULL, NULL, NULL),
('A602', 'A', 6, '602', 'C', 47, '242', 'N4', 3, NULL, NULL, NULL),
('A603', 'A', 6, '603', 'C', 47, '243', 'N4', 3, NULL, NULL, NULL),
('A604', 'A', 6, '604', 'B', 47, '244', 'N4', 3, NULL, NULL, NULL),
('A605', 'A', 6, '605', 'A', 34, '245', 'N4', 1, NULL, NULL, NULL),
('A606', 'A', 6, '606', 'B', 47, '246', 'N4', 3, NULL, NULL, NULL),
('A607', 'A', 6, '607', 'C', 47, '247', 'N4', 3, NULL, NULL, 5),
('A608', 'A', 6, '608', 'C', 47, '215', 'N4', 3, NULL, NULL, NULL),
('A609', 'A', 6, '609', 'B', 47, '216', 'N4', 3, NULL, NULL, NULL),
('A501', 'A', 5, '501', 'B', 47, '168', 'N3', 3, NULL, NULL, NULL),
('A502', 'A', 5, '502', 'C', 47, '169', 'N3', 3, NULL, NULL, NULL),
('A503', 'A', 5, '503', 'C', 47, '170', 'N3', 3, NULL, NULL, NULL),
('A504', 'A', 5, '504', 'B', 47, '171', 'N3', 3, NULL, NULL, NULL),
('A505', 'A', 5, '505', 'A', 34, '172', 'N3', 1, NULL, NULL, NULL),
('A506', 'A', 5, '506', 'B', 47, '173', 'N3', 3, NULL, NULL, NULL),
('A507', 'A', 5, '507', 'C', 47, '174', 'N3', 3, NULL, NULL, NULL),
('A508', 'A', 5, '508', 'C', 47, '175', 'N3', 3, NULL, NULL, NULL),
('A509', 'A', 5, '509', 'B', 47, '240', 'N4', 3, NULL, NULL, NULL),
('A401', 'A', 4, '401', 'B', 47, '161', 'N3', 3, NULL, NULL, NULL),
('A402', 'A', 4, '402', 'C', 47, '162', 'N3', 3, NULL, NULL, NULL),
('A403', 'A', 4, '403', 'C', 47, '163', 'N3', 3, NULL, NULL, NULL),
('A404', 'A', 4, '404', 'B', 47, '164', 'N3', 3, NULL, NULL, NULL),
('A405', 'A', 4, '405', 'A', 34, '165', 'N3', 1, NULL, NULL, NULL),
('A406', 'A', 4, '406', 'B', 47, '166', 'N3', 3, NULL, NULL, NULL),
('A407', 'A', 4, '407', 'C', 47, '167', 'N3', 3, NULL, NULL, NULL),
('A408', 'A', 4, '408', 'C', 47, '138', 'N3', 3, NULL, NULL, NULL),
('A409', 'A', 4, '409', 'B', 47, '139', 'N3', 3, NULL, NULL, NULL),
('A301', 'A', 3, '301', 'B', 47, '91', 'N2', 3, NULL, NULL, NULL),
('A302', 'A', 3, '302', 'C', 47, '92', 'N2', 3, NULL, NULL, NULL),
('A303', 'A', 3, '303', 'C', 47, '93', 'N2', 3, NULL, NULL, NULL),
('A304', 'A', 3, '304', 'B', 47, '94', 'N2', 3, NULL, NULL, NULL),
('A305', 'A', 3, '305', 'A', 34, '95', 'N2', 1, NULL, NULL, NULL),
('A306', 'A', 3, '306', 'B', 47, '96', 'N2', 3, NULL, NULL, NULL),
('A307', 'A', 3, '307', 'C', 47, '97', 'N2', 3, NULL, NULL, NULL),
('A308', 'A', 3, '308', 'C', 47, '98', 'N2', 3, NULL, NULL, NULL),
('A309', 'A', 3, '309', 'B', 47, '99', 'N2', 3, NULL, NULL, NULL),
('A201', 'A', 2, '201', 'B', 47, '84', 'N2', 3, NULL, NULL, NULL),
('A202', 'A', 2, '202', 'C', 47, '85', 'N2', 3, NULL, NULL, NULL),
('A203', 'A', 2, '203', 'C', 47, '86', 'N2', 3, NULL, NULL, NULL),
('A204', 'A', 2, '204', 'B', 47, '87', 'N2', 3, NULL, NULL, NULL),
('A205', 'A', 2, '205', 'A', 34, '88', 'N2', 1, NULL, NULL, NULL),
('A206', 'A', 2, '206', 'B', 47, '89', 'N2', 3, NULL, NULL, NULL),
('A207', 'A', 2, '207', 'C', 47, '90', 'N2', 3, NULL, NULL, NULL),
('A208', 'A', 2, '208', 'C', 47, '61', 'N2', 3, NULL, NULL, NULL),
('A209', 'A', 2, '209', 'B', 47, '62', 'N2', 3, NULL, NULL, NULL),
('A101', 'A', 1, '101', 'B', 47, '14', 'N1', 3, NULL, NULL, NULL),
('A102', 'A', 1, '102', 'C', 47, '15', 'N1', 3, NULL, NULL, NULL),
('A103', 'A', 1, '103', 'C', 47, '16', 'N1', 3, NULL, NULL, NULL),
('A104', 'A', 1, '104', 'B', 47, '17', 'N1', 3, NULL, NULL, NULL),
('A105', 'A', 1, '105', 'A', 34, '18', 'N1', 1, NULL, NULL, NULL),
('A106', 'A', 1, '106', 'B', 47, '19', 'N1', 3, NULL, NULL, NULL),
('A107', 'A', 1, '107', 'C', 47, '20', 'N1', 3, NULL, NULL, NULL),
('A108', 'A', 1, '108', 'C', 47, '21', 'N1', 3, NULL, NULL, NULL),
('A109', 'A', 1, '109', 'B', 47, '22', 'N1', 3, NULL, NULL, NULL),
('D601', 'D', 6, '601', 'C', 47, '224', 'N4', 3, NULL, NULL, NULL),
('D602', 'D', 6, '602', 'C', 47, '225', 'N4', 3, NULL, NULL, NULL),
('D603', 'D', 6, '603', 'A', 34, '226', 'N4', 1, NULL, NULL, NULL),
('D604', 'D', 6, '604', 'B', 47, '227', 'N4', 3, NULL, NULL, NULL),
('D605', 'D', 6, '605', 'C', 47, '228', 'N4', 3, NULL, NULL, NULL),
('D606', 'D', 6, '606', 'C', 47, '229', 'N4', 3, NULL, NULL, NULL),
('D607', 'D', 6, '607', 'B', 47, '230', 'N4', 3, NULL, NULL, NULL),
('D501', 'D', 5, '501', 'C', 47, '153', 'N3', 3, NULL, NULL, NULL),
('D502', 'D', 5, '502', 'C', 47, '152', 'N3', 3, NULL, NULL, NULL),
('D503', 'D', 5, '503', 'A', 34, '151', 'N3', 1, NULL, NULL, NULL),
('D504', 'D', 5, '504', 'B', 47, '150', 'N3', 3, NULL, NULL, NULL),
('D505', 'D', 5, '505', 'C', 47, '149', 'N3', 3, NULL, NULL, NULL),
('D506', 'D', 5, '506', 'C', 47, '148', 'N3', 3, NULL, NULL, NULL),
('D507', 'D', 5, '507', 'B', 47, '147', 'N3', 3, NULL, NULL, NULL),
('D401', 'D', 4, '401', 'C', 47, '160', 'N3', 3, NULL, NULL, NULL),
('D402', 'D', 4, '402', 'C', 47, '159', 'N3', 3, NULL, NULL, NULL),
('D403', 'D', 4, '403', 'A', 34, '158', 'N3', 1, NULL, NULL, NULL),
('D404', 'D', 4, '404', 'B', 47, '157', 'N3', 3, NULL, NULL, NULL),
('D405', 'D', 4, '405', 'C', 47, '156', 'N3', 3, NULL, NULL, NULL),
('D406', 'D', 4, '406', 'C', 47, '155', 'N3', 3, NULL, NULL, NULL),
('D407', 'D', 4, '407', 'B', 47, '154', 'N3', 3, NULL, NULL, NULL),
('D301', 'D', 3, '301', 'C', 47, '82', 'N2', 3, NULL, NULL, NULL),
('D302', 'D', 3, '302', 'C', 47, '81', 'N2', 3, NULL, NULL, NULL),
('D303', 'D', 3, '303', 'A', 34, '80', 'N2', 1, NULL, NULL, NULL),
('D304', 'D', 3, '304', 'B', 47, '79', 'N2', 3, NULL, NULL, NULL),
('D305', 'D', 3, '305', 'C', 47, '78', 'N2', 3, NULL, NULL, NULL),
('D306', 'D', 3, '306', 'C', 47, '77', 'N2', 3, NULL, NULL, NULL),
('D307', 'D', 3, '307', 'B', 47, '76', 'N2', 3, NULL, NULL, NULL),
('D201', 'D', 2, '201', 'C', 47, '23', 'N1', 3, NULL, NULL, NULL),
('D202', 'D', 2, '202', 'C', 47, '24', 'N1', 3, NULL, NULL, NULL),
('D203', 'D', 2, '203', 'A', 34, '25', 'N1', 1, NULL, NULL, NULL),
('D204', 'D', 2, '204', 'B', 47, '26', 'N1', 3, NULL, NULL, NULL),
('D205', 'D', 2, '205', 'C', 47, '27', 'N1', 3, NULL, NULL, NULL),
('D206', 'D', 2, '206', 'C', 47, '28', 'N1', 3, NULL, NULL, NULL),
('D207', 'D', 2, '207', 'B', 47, '83', 'N2', 3, NULL, NULL, NULL),
('D101', 'D', 1, '101', 'C', 47, '1', 'N1', 3, NULL, NULL, NULL),
('D102', 'D', 1, '102', 'C', 47, '2', 'N1', 3, NULL, NULL, NULL),
('D103', 'D', 1, '103', 'A', 34, '3', 'N1', 1, NULL, NULL, NULL),
('D104', 'D', 1, '104', 'B', 47, '4', 'N1', 3, NULL, NULL, NULL),
('D105', 'D', 1, '105', 'C', 47, '5', 'N1', 3, NULL, NULL, NULL),
('D106', 'D', 1, '106', 'C', 47, '6', 'N1', 3, NULL, NULL, NULL),
('D107', 'D', 1, '107', 'B', 47, '7', 'N1', 3, NULL, NULL, NULL),
('E601', 'E', 6, '601', 'B', 47, '248', 'N4', 3, NULL, NULL, NULL),
('E602', 'E', 6, '602', 'C', 47, '249', 'N4', 3, NULL, NULL, NULL),
('E603', 'E', 6, '603', 'C', 47, '250', 'N4', 3, NULL, NULL, NULL),
('E604', 'E', 6, '604', 'B', 47, '251', 'N4', 3, NULL, NULL, NULL),
('E605', 'E', 6, '605', 'A', 34, '252', 'N4', 1, NULL, NULL, NULL),
('E606', 'E', 6, '606', 'C', 47, '253', 'N4', 3, NULL, NULL, NULL),
('E607', 'E', 6, '607', 'C', 47, '254', 'N4', 3, NULL, NULL, NULL),
('E501', 'E', 5, '501', 'B', 47, '217', 'N4', 3, NULL, NULL, NULL),
('E502', 'E', 5, '502', 'C', 47, '218', 'N4', 3, NULL, NULL, NULL),
('E503', 'E', 5, '503', 'C', 47, '219', 'N4', 3, NULL, NULL, NULL),
('E504', 'E', 5, '504', 'B', 47, '220', 'N4', 3, NULL, NULL, NULL),
('E505', 'E', 5, '505', 'A', 34, '221', 'N4', 1, NULL, NULL, NULL),
('E506', 'E', 5, '506', 'C', 47, '222', 'N4', 3, NULL, NULL, NULL),
('E507', 'E', 5, '507', 'C', 47, '223', 'N4', 3, NULL, NULL, NULL),
('E401', 'E', 4, '401', 'B', 47, '140', 'N3', 3, NULL, NULL, NULL),
('E402', 'E', 4, '402', 'C', 47, '141', 'N3', 3, NULL, NULL, NULL),
('E403', 'E', 4, '403', 'C', 47, '142', 'N3', 3, NULL, NULL, NULL),
('E404', 'E', 4, '404', 'B', 47, '143', 'N3', 3, 'E504', '504', NULL),
('E405', 'E', 4, '405', 'A', 34, '144', 'N3', 1, 'E505', '505', NULL),
('E406', 'E', 4, '406', 'C', 47, '145', 'N3', 3, 'E506', '506', NULL),
('E407', 'E', 4, '407', 'C', 47, '146', 'N3', 3, 'E507', '507', NULL),
('E301', 'E', 3, '301', 'B', 47, '70', 'N3', 3, NULL, NULL, NULL),
('E302', 'E', 3, '302', 'C', 47, '71', 'N3', 3, NULL, NULL, NULL),
('E303', 'E', 3, '303', 'C', 47, '72', 'N3', 3, NULL, NULL, NULL),
('E304', 'E', 3, '304', 'B', 47, '73', 'N3', 3, NULL, NULL, NULL),
('E305', 'E', 3, '305', 'A', 34, '74', 'N3', 1, NULL, NULL, NULL),
('E306', 'E', 3, '306', 'C', 47, '75', 'N3', 3, NULL, NULL, NULL),
('E307', 'E', 3, '307', 'C', 47, '100', 'N3', 3, NULL, NULL, NULL),
('E201', 'E', 2, '201', 'B', 47, '63', 'N2', 3, NULL, NULL, NULL),
('E202', 'E', 2, '202', 'C', 47, '64', 'N2', 3, NULL, NULL, NULL),
('E203', 'E', 2, '203', 'C', 47, '65', 'N2', 3, NULL, NULL, NULL),
('E204', 'E', 2, '204', 'B', 47, '66', 'N2', 3, NULL, NULL, NULL),
('E205', 'E', 2, '205', 'A', 34, '67', 'N2', 1, NULL, NULL, NULL),
('E206', 'E', 2, '206', 'C', 47, '68', 'N2', 3, NULL, NULL, NULL),
('E207', 'E', 2, '207', 'C', 47, '69', 'N2', 3, NULL, NULL, NULL),
('E101', 'E', 1, '101', 'B', 47, '8', 'N1', 3, NULL, NULL, NULL),
('E102', 'E', 1, '102', 'C', 47, '9', 'N1', 3, NULL, NULL, NULL),
('E103', 'E', 1, '103', 'C', 47, '10', 'N1', 3, NULL, NULL, NULL),
('E104', 'E', 1, '104', 'B', 47, '11', 'N1', 3, NULL, NULL, NULL),
('E105', 'E', 1, '105', 'A', 34, '12', 'N1', 1, NULL, NULL, NULL),
('E106', 'E', 1, '106', 'C', 47, '13', 'N1', 3, NULL, NULL, NULL),
('E107', 'E', 1, '107', 'C', 47, '48', 'N1', 3, NULL, NULL, NULL)
) AS v("name", "torre", "nivel", "numero", "tipo", "area", "parqueo", "nivel_parqueo", "habitaciones", "source_id", "source_numero", "source_nivel") ON TRUE
JOIN "tower" t ON t."project_id" = p."id" AND t."name" = v."torre"
WHERE p."code" = 'BNT'
ON CONFLICT ("project_id", "name") DO NOTHING;
