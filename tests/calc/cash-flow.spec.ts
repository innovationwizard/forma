/**
 * WS-4 cash flow. Fixtures are synthetic and stay under tests/.
 */

import { describe, expect, it } from "vitest";

import { cashFlow } from "../../src/lib/calc/cash-flow";

describe("cashFlow", () => {
  it("nets preventas, cash contributions, and draws against expenditures", () => {
    const result = cashFlow({
      expenses: [{ isoDate: "2026-03-02", amountUsd: "40" }],
      preventas: [{ isoDate: "2026-03-10", amountUsd: "15" }],
      accionistas: [{ isoDate: "2026-03-11", amountUsd: "30" }],
      banco: [{ isoDate: "2026-03-12", amountUsd: "10" }],
      annualRate: "0",
    });

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.netUsd).toBe("15");
    expect(result.rows[0]?.fuente).toBe("Autofinanciado");
    expect(result.rows[0]?.interestUsd).toBe("0");
  });

  it("names every source that brought cash in a negative month", () => {
    const result = cashFlow({
      expenses: [{ isoDate: "2026-04-01", amountUsd: "100" }],
      preventas: [{ isoDate: "2026-04-02", amountUsd: "10" }],
      accionistas: [{ isoDate: "2026-04-03", amountUsd: "-5" }],
      banco: [{ isoDate: "2026-04-04", amountUsd: "20" }],
      annualRate: "0",
    });

    expect(result.rows[0]?.netUsd).toBe("-75");
    expect(result.rows[0]?.fuente).toBe("Banco, Preventas");
  });

  it("leaves the source blank when a negative month had no inflow", () => {
    const result = cashFlow({
      expenses: [{ isoDate: "2026-05-01", amountUsd: "8" }],
      preventas: [],
      accionistas: [],
      banco: [],
      annualRate: "0.12",
    });

    expect(result.rows[0]?.fuente).toBe("");
    expect(result.rows[0]?.interestUsd).toBe("0");
  });

  it("charges interest on the drawn balance, including a later quiet month", () => {
    const result = cashFlow({
      expenses: [{ isoDate: "2026-02-01", amountUsd: "1" }],
      preventas: [],
      accionistas: [],
      banco: [{ isoDate: "2026-01-15", amountUsd: "1200" }],
      annualRate: "0.12",
    });

    expect(result.rows.map((row) => row.mes)).toEqual(["2026-01", "2026-02"]);
    expect(result.rows[0]?.interestUsd).toBe("12");
    expect(result.rows[1]?.interestUsd).toBe("12");
    expect(result.rows[1]?.netUsd).toBe("-1");
    expect(result.rows[0]?.netUsd).toBe("1200");
    expect(result.netUsd).toBe("1199");
  });
});
