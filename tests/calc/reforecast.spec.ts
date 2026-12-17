/**
 * WS-3 reforecast. Fixtures are synthetic and stay under tests/.
 */

import { describe, expect, it } from "vitest";

import { reforecast } from "../../src/lib/calc/reforecast";

describe("reforecast", () => {
  it("divides the unspent budget by the months still ahead", () => {
    const result = reforecast({
      totalBudgetUsd: "100",
      executedUsd: "50",
      monthsRemaining: 10,
    });

    expect(result.remainingUsd).toBe("50");
    expect(result.perMonthUsd).toBe("5");
  });

  it("returns no monthly figure when no months remain", () => {
    const result = reforecast({
      totalBudgetUsd: "100",
      executedUsd: "40",
      monthsRemaining: 0,
    });

    expect(result.remainingUsd).toBe("60");
    expect(result.perMonthUsd).toBeNull();
  });

  it("keeps a negative remainder", () => {
    const result = reforecast({
      totalBudgetUsd: "80",
      executedUsd: "100",
      monthsRemaining: 4,
    });

    expect(result.remainingUsd).toBe("-20");
    expect(result.perMonthUsd).toBe("-5");
  });
});
