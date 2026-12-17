import fs from "node:fs";

const text = fs.readFileSync("BENESTARE_Units.csv", "utf8").replace(/^\uFEFF/, "");
const lines = text.split(/\r?\n/).filter((line) => line.split(";").some((cell) => cell.trim().length > 0));
const headerLine = lines.findIndex((line) => line.split(";")[0].trim().toUpperCase() === "ID");
if (headerLine < 0) throw new Error("header missing");
const body = lines.slice(headerLine);
const header = body[0]
  .split(";")
  .map((cell) =>
    cell
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/²/g, "2"),
  );
const headerIndex = Object.fromEntries(header.map((name, index) => [name, index]));
const renamed = new Set(["143", "144", "145", "146"]);
const rows = [];
const names = new Set();

function quote(value) {
  return `'${value.replace(/'/g, "''")}'`;
}

for (const line of body.slice(1)) {
  const cells = line.split(";");
  const get = (key) => (cells[headerIndex[key]] ?? "").trim();
  const id = get("id");
  const torre = get("torre");
  const nivel = Number(get("nivel"));
  const numero = get("numero");
  const tipo = get("tipo");
  const metros = get("mts2");
  const parqueo = get("parqueo");
  const nivelParqueo = get("nivel parqueo");
  const habitaciones = Number(get("habitaciones"));
  let name = id;
  let storedNumero = numero;
  let storedNivel = nivel;
  let sourceId = "NULL";
  let sourceNumero = "NULL";
  let sourceNivel = "NULL";
  if (
    torre === "E" &&
    nivel === 4 &&
    renamed.has(parqueo) &&
    (id === "E504" || id === "E505" || id === "E506" || id === "E507")
  ) {
    const next = String(Number(numero) - 100);
    name = `E${next}`;
    storedNumero = next;
    sourceId = quote(id);
    sourceNumero = quote(numero);
  }
  if (id === "A607" && nivel === 5) {
    storedNivel = 6;
    sourceNivel = "5";
  }
  if (names.has(name)) throw new Error(`duplicate ${name}`);
  names.add(name);
  rows.push(
    `(${quote(name)}, ${quote(torre)}, ${storedNivel}, ${quote(storedNumero)}, ${quote(tipo)}, ${Number(metros)}, ${quote(parqueo)}, ${quote(nivelParqueo)}, ${habitaciones}, ${sourceId}, ${sourceNumero}, ${sourceNivel})`,
  );
}

if (rows.length !== 282) throw new Error(`count ${rows.length}`);

const tables = [
  "bank_account",
  "budget_execution_partition",
  "budget_category",
  "budget_sub_item",
  "expenditure",
  "rv_units",
  "rv_reservations",
  "rv_freeze_requests",
  "investment_phase",
  "monthly_projection",
  "credit_facility",
  "appraisal",
  "disbursement",
  "cap_adjustment",
  "data_quality_flag",
  "bank_statement_import",
  "bank_transaction",
  "rv_payment",
  "issued_cheque",
];

const add = tables.map((table) => `ALTER TABLE "${table}" ADD COLUMN "project_id" UUID;`).join("\n");
const fill = tables
  .map(
    (table) =>
      `UPDATE "${table}" SET "project_id" = (SELECT "id" FROM "project" ORDER BY "created_at" ASC LIMIT 1) WHERE "project_id" IS NULL;`,
  )
  .join("\n");
const required = tables
  .map((table) => `ALTER TABLE "${table}" ALTER COLUMN "project_id" SET NOT NULL;`)
  .join("\n");
const foreignKeys = tables
  .map(
    (table) =>
      `ALTER TABLE "${table}" ADD CONSTRAINT "${table}_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;`,
  )
  .join("\n");
const indexes = tables
  .map((table) => `CREATE INDEX "${table}_project_id_idx" ON "${table}"("project_id");`)
  .join("\n");

const sqlText = `-- Multi-project. Existing rows stay on the oldest project (Santa Elena).
-- Benestare is inserted after that backfill, with presupuesto 0.
-- Santa Elena amounts, dates, and the locked rate are not copied.
-- Apply this in the orion SQL editor before deploying the code that reads project_id.
-- RLS is unchanged. Prisma remains the live gate.

${add}

-- One project exists. Point every current row at it. Totals do not move.
${fill}

${required}

${foreignKeys}

${indexes}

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
${rows.join(",\n")}
) AS v("name", "torre", "nivel", "numero", "tipo", "area", "parqueo", "nivel_parqueo", "habitaciones", "source_id", "source_numero", "source_nivel") ON TRUE
JOIN "tower" t ON t."project_id" = p."id" AND t."name" = v."torre"
WHERE p."code" = 'BNT'
ON CONFLICT ("project_id", "name") DO NOTHING;
`;

fs.mkdirSync("prisma/migrations/20261217203300_multi_project_benestare", { recursive: true });
fs.writeFileSync("prisma/migrations/20261217203300_multi_project_benestare/migration.sql", sqlText);
console.log(`rows ${rows.length} bytes ${sqlText.length}`);
