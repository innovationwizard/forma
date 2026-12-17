/**
 * WS-2 monthly result. Fixtures are synthetic and stay under tests/.
 */

import { describe, expect, it } from "vitest";

import { monthlyResult } from "../../src/lib/calc/monthly-result";

describe("monthlyResult", () => {
  it("subtracts that month's expenditures from that month's payments", () => {
    const result = monthlyResult(
      [
        { isoDate: "2026-02-10", amountUsd: "100.00" },
        { isoDate: "2026-02-20", amountUsd: "50.50" },
      ],
      [{ isoDate: "2026-02-15", amountUsd: "40.25" }],
    );

    expect(result.rows).toEqual([
      {
        mes: "2026-02",
        incomeUsd: "150.5",
        expenseUsd: "40.25",
        resultUsd: "110.25",
      },
    ]);
    expect(result.resultUsd).toBe("110.25");
  });

  it("keeps quiet months between the first and last figure", () => {
    const result = monthlyResult(
      [{ isoDate: "2026-01-05", amountUsd: "10" }],
      [{ isoDate: "2026-03-01", amountUsd: "3" }],
    );

    expect(result.rows.map((row) => row.mes)).toEqual(["2026-01", "2026-02", "2026-03"]);
    expect(result.rows[1]).toEqual({
      mes: "2026-02",
      incomeUsd: "0",
      expenseUsd: "0",
      resultUsd: "0",
    });
  });

  it("lets the result be negative and ignores an undated row", () => {
    const result = monthlyResult(
      [{ isoDate: "not-a-date", amountUsd: "999" }],
      [{ isoDate: "2026-04-30", amountUsd: "25" }],
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.incomeUsd).toBe("0");
    expect(result.rows[0]?.expenseUsd).toBe("25");
    expect(result.rows[0]?.resultUsd).toBe("-25");
  });

  it("returns no rows when nothing is dated", () => {
    expect(monthlyResult([], []).rows).toEqual([]);
  });
});
