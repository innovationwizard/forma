/**
 * WS-1 month cutoff. Fixtures are synthetic and stay under tests/.
 */

import { describe, expect, it } from "vitest";

import {
  endOfMonthIso,
  enumerateMonths,
  formatMonthLabel,
  hrefWithMes,
  monthsFromIsoDates,
  parseMes,
  projectMonthIndex,
  resolveExecutionMonth,
} from "../../src/lib/execution/month";

describe("parseMes", () => {
  it("accepts YYYY-MM and rejects anything else", () => {
    expect(parseMes("2026-02")).toBe("2026-02");
    expect(parseMes(" 2026-02 ")).toBe("2026-02");
    expect(parseMes("2026-2")).toBeNull();
    expect(parseMes("2026-13")).toBeNull();
    expect(parseMes("febrero")).toBeNull();
    expect(parseMes(null)).toBeNull();
  });
});

describe("endOfMonthIso", () => {
  it("uses the real last day, including leap years", () => {
    expect(endOfMonthIso("2024-02")).toBe("2024-02-29");
    expect(endOfMonthIso("2025-02")).toBe("2025-02-28");
    expect(endOfMonthIso("2026-12")).toBe("2026-12-31");
    expect(endOfMonthIso("2026-04")).toBe("2026-04-30");
  });

  it("includes the last day and excludes the next day", () => {
    const through = endOfMonthIso("2024-02");
    expect("2024-02-29" <= through).toBe(true);
    expect("2024-03-01" <= through).toBe(false);
  });
});

describe("enumerateMonths", () => {
  it("includes the endpoints and the months between them", () => {
    expect(enumerateMonths("2017-12-15", "2018-02-01")).toEqual(["2017-12", "2018-01", "2018-02"]);
  });

  it("returns one month when min and max fall in the same month", () => {
    expect(monthsFromIsoDates(["2026-04-02", "2026-04-30"])).toEqual(["2026-04"]);
  });
});

describe("resolveExecutionMonth", () => {
  const months = ["2026-01", "2026-02", "2026-03"];

  it("keeps a requested month that is in the list", () => {
    expect(resolveExecutionMonth(months, "2026-02")).toBe("2026-02");
  });

  it("falls back to the latest month", () => {
    expect(resolveExecutionMonth(months, null)).toBe("2026-03");
    expect(resolveExecutionMonth(months, "2019-01")).toBe("2026-03");
    expect(resolveExecutionMonth([], "2026-03")).toBeNull();
  });
});

describe("projectMonthIndex", () => {
  const start = new Date("2025-04-22T00:00:00.000Z");

  it("counts the start month as 1 and months before the start as 0", () => {
    expect(projectMonthIndex(start, new Date("2025-04-30T00:00:00.000Z"))).toBe(1);
    expect(projectMonthIndex(start, new Date("2025-03-31T00:00:00.000Z"))).toBe(0);
    expect(projectMonthIndex(start, new Date("2025-06-01T00:00:00.000Z"))).toBe(3);
  });
});

describe("formatMonthLabel", () => {
  it("renders a Guatemalan Spanish month and year", () => {
    expect(formatMonthLabel("2026-02").toLowerCase()).toContain("febrero");
    expect(formatMonthLabel("2026-02")).toContain("2026");
  });
});

describe("hrefWithMes", () => {
  it("puts mes on the path and keeps other params", () => {
    expect(hrefWithMes("/ejecucion", "2026-02")).toBe("/ejecucion?mes=2026-02");
    expect(hrefWithMes("/category/TERRENOS", "2026-02", { sort: "date_asc", q: "" })).toBe(
      "/category/TERRENOS?sort=date_asc&mes=2026-02",
    );
  });
});
