/** Minimal CSV. Comma or semicolon. A BOM and blank rows are ignored. */

export interface CsvTable {
  headers: string[];
  rows: { line: number; cells: Record<string, string> }[];
}

export function parseCsv(text: string): CsvTable {
  const stripped = text.replace(/^\uFEFF/, "");
  const delimiter = stripped.includes(";") && !stripped.includes(",") ? ";" : guessDelimiter(stripped);
  const records = splitRecords(stripped, delimiter);
  const table = records.filter((record) => record.cells.some((cell) => cell.trim().length > 0));
  const header = table[0];
  if (header == null) return { headers: [], rows: [] };
  const headers = header.cells.map((cell) => cell.trim());
  const rows = table.slice(1).map((record) => {
    const cells: Record<string, string> = {};
    headers.forEach((name, index) => {
      cells[normalizeHeader(name)] = (record.cells[index] ?? "").trim();
    });
    return { line: record.line, cells };
  });
  return { headers, rows };
}

export function normalizeHeader(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/²/g, "2")
    .replace(/\s+/g, " ");
}

export function cell(row: Record<string, string>, ...names: string[]): string {
  for (const name of names) {
    const value = row[normalizeHeader(name)];
    if (value != null && value.length > 0) return value;
  }
  return "";
}

/** YYYY-MM-DD only. Conversion of other formats happens outside the app. */
export function parseIsoDate(value: string): string | null {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

/**
 * A plain decimal. `1,234.56` and `1234,56` are both accepted.
 * Returns null when the cell is empty or not a number.
 */
export function parseAmount(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  let normalized = trimmed.replace(/\s/g, "");
  if (normalized.includes(",") && normalized.includes(".")) {
    normalized = normalized.replace(/,/g, "");
  } else if (normalized.includes(",")) {
    normalized = normalized.replace(",", ".");
  }
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const number = Number(normalized);
  if (!Number.isFinite(number)) return null;
  return number.toString();
}

export function roundMoney(value: number): string {
  return (Math.round(value * 100) / 100).toFixed(2);
}

function guessDelimiter(text: string): "," | ";" {
  const line = text.split(/\r?\n/).find((row) => row.trim().length > 0) ?? "";
  const semis = line.split(";").length;
  const commas = line.split(",").length;
  return semis > commas ? ";" : ",";
}

function splitRecords(text: string, delimiter: string): { line: number; cells: string[] }[] {
  const records: { line: number; cells: string[] }[] = [];
  let cells: string[] = [];
  let current = "";
  let inQuotes = false;
  let line = 1;
  let recordLine = 1;
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!;
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
        if (char === "\n") line++;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === delimiter) {
      cells.push(current);
      current = "";
      continue;
    }
    if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      cells.push(current);
      records.push({ line: recordLine, cells });
      cells = [];
      current = "";
      line++;
      recordLine = line;
      continue;
    }
    current += char;
  }
  if (current.length > 0 || cells.length > 0) {
    cells.push(current);
    records.push({ line: recordLine, cells });
  }
  return records;
}
