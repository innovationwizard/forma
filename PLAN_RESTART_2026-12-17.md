# FORMA restart — usable and multi-project

**Date:** 2026-12-17  
**Supersedes for this effort:** the July plan's "multi-project is a later refactor" note. It does not reopen WS-1–WS-4.  
**Status:** units inventory locked (2026-12-17). `BENESTARE_Units.csv` is mapped in §5.7. Five cells are corrected on load, and the file's original values are kept on the row (§7.7). The file itself is not rewritten.

---

## 1. Intent

The app should be usable at once, for more than one project, with **Benestare** present from the first release of this work. Santa Elena stays. A person signs in, chooses a project, and every screen shows only that project.

"Usable" means a person can put a project's records into the app by uploading a CSV prepared outside the app, on the selected project, and then read those records on the screens that already exist (dashboard, including **Falta por ejecutar**, Ejecución, Resultado, Flujo).

The app does not accept that CSV today. See §2.1. The files and the locked rules are §5.6.

Deploy, new roles, Odoo, tasks, and materials are not part of this effort.

## 2. Where the code is today

D11 locked a single project. `Project` exists, and nothing else points at it. Queries take the first project row (`findFirst` / `findFirstOrThrow`). Categories, units, expenditures, payments, contributions, disbursements, and the credit facility are global.

WS-1 through WS-4 were built on that assumption. Their numbers are correct for Santa Elena only. After this work, the same screens must take a project id and ignore the other project's rows.

The database is the `forma` schema on the shared orion Supabase project. Role comes from `forma.users`. Row-level security still checks the shared JWT role and is not the live gate. Prisma is the live gate.

### 2.1 CSV upload — not built

There is no CSV parser and no CSV upload in the app. `src/` does not mention CSV. The upload action allows only `.xls` and `.xlsx`, and rejects anything else, including `.csv`.

What does exist:

| Path | What it accepts | What it writes |
|---|---|---|
| **Importar** (`/import/new`) | One Excel bank statement, 10 MB | Bronze rows always. Silver rows only when the file matches **G&T Continental**: a current-account statement (`ESTADO DE CUENTA…`, columns Fecha / Referencia / Descripción / Débito / Crédito / Saldo) or a G&T cheque register. Those become unclassified bank transactions, or issued cheques. They do not become budget expenditures or house payments until someone classifies each row in **Bandeja**. |
| Promerica, BAC, Industrial | Registered, turned off | Nothing. Batch 14 was left waiting on real samples. |
| **Nueva transacción** (`/entry/new`) | One expenditure, typed in | One `Expenditure` |
| House page | One payment, typed in | One `RvPayment` |
| `scripts/xlsx/` | The Santa Elena workbook, run by a developer, then seeded | Santa Elena's budget, units, and history. Not a screen. Not a CSV importer. Built for that workbook's sheet names and labels. |

A CSV of the same bank movements would be rejected at the door. Saving it as Excel would still fail the G&T layout check, so the rows would be stored raw and would not become transactions. A CSV of expenditures, payments, units, or budget lines has no screen at all.

So the upload the restart needs — records converted to CSV outside the app, loaded onto the selected project — is a gap to close, not a feature to turn on.

## 3. Target behavior

- Two projects: the existing Santa Elena row, and a new Benestare row.
- The active project is chosen in the header and kept on the URL (`proyecto`). A shared link opens that project. The server reads it. There is no second copy of the screens.
- Santa Elena's current totals do not move when the column is backfilled. Benestare's rows never appear on Santa Elena, and the reverse.
- **Falta por ejecutar**, Ejecución, Resultado, and Flujo use the selected project's budget, expenditures, payments, cash contributions, and disbursements.
- Exchange rates from BANGUAT stay one cache for the whole app. They are not a project's property.
- **Locked:** every signed-in user sees both projects. The role stays what they have today (`MASTER`, `CEO`, `ANALISTA`, `AUXILIAR`) and applies to both.

## 4. Data split

| Stays shared | Belongs to one project |
|---|---|
| `User`, auth | Budget partitions, categories, sub-items |
| `ExchangeRate` | Towers, units, reservations, freeze requests, payments |
| | Expenditures, partner contributions, investment phases |
| | Monthly projection, credit facility, appraisals, disbursements, cap adjustments, ISR obligations |
| | Bank-statement imports and the rows classified from them |
| | Issued cheques, data-quality flags raised by that project's import or entry |
| | Audit rows for those entities (`project_id` stored on the log) |

**Locked:** vendors (`Partner`) are shared. Bank accounts belong to the project. The exchange-rate cache stays shared.

## 5. Sequence

Each step leaves Santa Elena readable. No step deletes a row.

### 5.1 Project column

Add nullable `project_id` on the per-project tables in §4. Backfill every existing row to the Santa Elena project. Then set the column required. Unique keys that are global today and would collide across projects (category code, unit name, projection month) become unique per project.

DDL is applied by Jorge in the orion SQL editor, same as the current migration practice. Prisma's `migrate dev` stays unused.

### 5.2 One project in every query

A single helper resolves the active project from `proyecto`, and falls back to Santa Elena when the parameter is missing or unknown. Dashboard, Ejecución, Resultado, Flujo, forecast, sales, category, inbox, import, entry, and settings read and write through that id. Category codes in URLs are looked up inside the active project.

### 5.3 Switcher

The header lists the projects and links to the same page with the other `proyecto`. The current page's other parameters (`mes`, sort, filters) stay. The dashboard hero, the four new views, and Falta por ejecutar show the name of the active project.

### 5.4 Benestare

The switcher label is **Benestare**. Santa Elena's legal name, address, dates, landowner, notes, and locked exchange rate are not copied.

| Field | Value |
|---|---|
| Legal name | Inversiones Inmobiliarias Chinautla, S.A. |
| Company | Benestare |
| Project code | BNT |
| Location | 15 avenida final, lote 34-A, Colonia Jocotales, zona 6, municipio de Chinautla, departamento de Guatemala |

`currencyPrimary` is GTQ. `lockedExchangeRate` stays empty (the column becomes optional) because Benestare uses the daily BANGUAT rate. On insert, the category clone from §5.6 is applied: presupuesto 0 on every cloned category. Units and movements come only from the files in §5.6.

Start and end are not one pair for the project. They come from the master workbook sheet **Tiempos de entrega** (Inicio de Obra, Entrega) and are stored per tower as `obra_inicio_date` and `entrega_date`. There is no tower table today. These five rows are the towers:

| Torre | obra_inicio_date | entrega_date |
|---|---|---|
| A | 2026-03-01 | 2027-01-01 |
| B | 2026-06-01 | 2027-07-01 |
| C | 2026-11-01 | 2028-01-01 |
| D | 2027-04-01 | 2028-03-01 |
| E | 2027-08-01 | 2028-07-01 |

**Locked.** The schema gains a tower on the project. Each tower has one `obra_inicio_date` and one `entrega_date`. Benestare's five rows are those towers. Santa Elena has no towers. Its `startDate` and `projectedEndDate` stay as they are. Benestare's project row does not receive a synthetic span, and it does not receive one tower's dates in those two columns. The columns become optional. On a project that has towers, the dashboard lists each tower with its own window. Meses restantes is counted on that tower's window. The single project-level "por mes" figure is omitted there, because egresos are not assigned to a tower and one restante cannot be split across five clocks.

### 5.5 Prove the wall

After the backfill, Santa Elena's presupuesto, ejecutado, and the WS-2 / WS-4 month totals match the figures from before the column existed. A row written while Benestare is selected is invisible when Santa Elena is selected.

### 5.6 CSV upload

New screen, on the selected project. ANALISTA and AUXILIAR can upload; CEO cannot. Each row carries a `ref` chosen outside the app. Uploading the same `ref` again on the same project updates that row. A `ref` missing from a later file is left in place.

Credit draws are out of this effort. Flujo's Banco column and Costo financiero stay empty on a project with no draws.

| File | Becomes | Shows up on |
|---|---|---|
| Egresos | `Expenditure`, categorized into the cloned categories | Dashboard ejecutado, Ejecución, Resultado, Flujo egresos |
| Units inventory | `BENESTARE_Units.csv`, mapped in §5.7. Each unit is tied to its tower. | Ventas |
| Payments | `RvPayment` on the unit named in the file | Resultado ingresos, Flujo preventas |
| Accionistas | `PartnerContribution` cash (`CASH_CALL`, `CASH_PURCHASE`, or `DISTRIBUTION` when the amount is negative) | Flujo accionistas. Not ingresos. |
| Bank movements | Unclassified `BankTransaction`, after a bronze row so provenance stays | Bandeja. Not ejecutado, not ingresos, not Flujo, until someone classifies the row later. |

The bank file does not go through the G&T Excel parser. Columns: account number, bank name, date, signed amount (positive in, negative out), description, optional reference. The account is created on the selected project when that number is new. The same account number cannot belong to two projects.

**Locked rules**

- The bank file only fills Bandeja. It never creates an egreso, a payment, or a shareholder row. Ejecutado comes from the egresos file. Classifying a bank row that is already in the egresos file counts that money twice.
- Categories are not invented from the egresos file. Benestare receives a clone of Santa Elena's partitions and categories (code, name, order, hidden flag, commission rate). Santa Elena's internal partidas (the L3 lines, with their quantities and prices) are not cloned. An egreso names one of those cloned categories. An unknown category name is rejected and listed.
- A payment names a unit from the inventory. A name that is not in the inventory is rejected. Units are not created from the payment file, and they are not called houses. Each Benestare unit names its tower. Santa Elena's units stay without a tower.
- A shareholder name that matches a shared vendor is reused. A name that matches nobody is rejected and listed. A new person is not created.
- **Currency follows the project.** Santa Elena's stored rows are not re-rated. Amounts uploaded onto Santa Elena are USD and are stored as USD. Amounts uploaded onto Benestare are GTQ. For payments, shareholder cash, and bank movements, `amountUsd` is the GTQ amount divided by the BANGUAT rate. IVA is not split off those rows. For an egreso, the file amount is **con IVA**. Sin IVA is that amount divided by 1.12. IVA is the difference. `amountUsd` is the sin-IVA GTQ amount divided by the BANGUAT rate, which is what Ejecutado counts. The rate is written onto the row. The rate comes from the shared `ExchangeRate` cache. A date with no published rate uses the nearest previous cached BANGUAT rate, and the row records that the rate date differs. If no earlier rate exists, the row is rejected. The importer does not use 7.7 and does not use Santa Elena's locked rate. The existing BANGUAT backfill fills the cache for the file's dates before those rows are converted. Existing Santa Elena rates stay as they are.
- Cloned categories start at presupuesto 0, and their budget percentage is 0. Ajustes can change the amount later. Until then, Falta por ejecutar treats the budget as zero. Codes, names, order, the hidden flag, and the commission rate are copied. L3 partidas are not.

### 5.7 Units file — `BENESTARE_Units.csv`

Semicolon-separated. A BOM and a blank row precede the header. The header is `ID`, `Torre`, `Nivel`, `NÚMERO`, `TIPO`, `MTS²`, `PARQUEO`, `NIVEL PARQUEO`, `HABITACIONES`. `Nivel` is stored with its trailing spaces stripped. 282 data rows. No price, no buyer, no sale date, and no enganche. Those stay empty. Santa Elena's 0.25 enganche default is not applied.

| Column | Stored as |
|---|---|
| ID | Unit key. It equals Torre + NÚMERO on every row. Payments name this key. |
| Torre | Tower A–E. Counts: A 54, B 78, C 66, D 42, E 42. |
| Nivel | Floor, as written. |
| NÚMERO | Unit number, as written. |
| TIPO | Unit type. A, B, or C. |
| MTS² | Area. 34 or 47 on every row. |
| PARQUEO | Parking stall. All 282 values are distinct. |
| NIVEL PARQUEO | Parking level. N1, N2, N3, or N4. |
| HABITACIONES | Bedrooms. In this file, type A is 34 m² and 1 bedroom. Types B and C are 47 m² and 3 bedrooms. A later row that breaks that pattern is stored as written and listed. |

Five cells are corrected on load, as locked in §7.7. The file on disk is not rewritten. Each corrected row keeps the original cell value beside the stored one. After that correction the 282 IDs are distinct.

## 6. Out of this effort

- WS-5 and WS-6 (invoice lag, auto-classification)
- Tasks, materials, user-admin screens
- Odoo, Puerta Abierta commercialization, investor decks
- A third project, a project-creation wizard, and the Boulevard 5 creator
- Credit draws, the credit facility, and Costo financiero
- Promerica, BAC, and Industrial parsers
- Replacing the read-only forecast with an editable model
- Rewriting row-level security, except that new policies must not be written on the old JWT role check

## 7. Decisions

1. **Benestare's contents — locked.** No workbook of movements. Categories are cloned with presupuesto 0 (§5.6). Units are `BENESTARE_Units.csv` (§5.7). Legal name, company, code, and location are the values in §5.4. Dates are the five tower windows in that same section, not one project pair.
2. **What "usable" loads — locked.** CSVs prepared outside the app: egresos, a units inventory, payments against those units, shareholder cash, and bank movements. Credit draws are out. The screen and the column rules are §5.6.
3. **Who sees Benestare — locked.** Every signed-in user sees both projects. The role stays the one they have today, and it applies to both.
4. **Vendors and bank accounts — locked.** Vendors are shared. Bank accounts belong to the project. The exchange-rate cache stays shared.

### 7.5 Locked with the file list

1. **Presupuesto.** Cloned categories start at 0. Santa Elena's amounts are not copied.
2. **Identity — supplied.** Legal name Inversiones Inmobiliarias Chinautla, S.A. Company Benestare. Code BNT. Location is the Chinautla address in §5.4. Dates are the five tower windows.
3. **IVA.** A Benestare egreso amount is con IVA. Sin IVA is that amount ÷ 1.12. Ejecutado uses the sin-IVA amount, converted to USD at the date's BANGUAT rate. Payments, shareholder cash, and bank movements are not split.

### 7.6 Towers — locked

The schema is updated to hold more than one tower, with one start and one end on each tower (`obra_inicio_date`, `entrega_date`). Benestare is towers A–E with the dates in §5.4. A unit belongs to one tower. The inventory names that tower, and a unit row without one is rejected.

Santa Elena is unchanged: no towers, and the project keeps its own start and end. Benestare's project row does not store a stand-in pair. Screens that used that pair list the towers instead, and meses restantes is per tower. Egresos stay on the project, so Falta por ejecutar does not publish one "por mes" number across all five towers.

### 7.7 Units file — locked

The file on disk stays as provided. The load applies these five corrections and keeps the original cell on the row.

1. The second E504, E505, E506, and E507 — Torre E, nivel 4, parking 143–146, parking level N3, following E401–E403 — are stored as **E404, E405, E406, and E407**. NÚMERO is stored as 404–407. The file's ID and NÚMERO (504–507) stay on the row. The first copy, nivel 5, parking 220–223, stays E504–E507.
2. **A607** is stored with Nivel 6. The file's Nivel 5 stays on the row. The ID remains A607.

## 8. Done when

- The header switches between Santa Elena and Benestare.
- Santa Elena's dashboard totals are unchanged by the backfill.
- Ejecución, Resultado, Flujo, and Falta por ejecutar follow the selected project.
- An expenditure saved on Benestare does not appear on Santa Elena.
- Benestare is a real project row, not a label on Santa Elena's data.
- Benestare's categories are the cloned set, each with presupuesto 0. Its units come from the inventory file, and each unit names a tower. The project row carries the legal name, company, code, and location in §5.4. Towers A–E carry `obra_inicio_date` and `entrega_date`. Santa Elena's start and end are unchanged.
- A CSV of egresos, payments, shareholder cash, or bank movements, uploaded while Benestare is selected, is readable on Benestare and absent on Santa Elena. Payments attach to units from the inventory. Bank rows stay in Bandeja. Benestare amounts are stored in GTQ and in USD at that date's BANGUAT rate. Santa Elena's existing USD figures are unchanged.
