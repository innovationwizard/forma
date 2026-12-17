/**
 * Benestare inventory corrections. The file on disk is not rewritten.
 * The stored unit keeps the file's original cell beside the correction.
 */

export interface InventoryInput {
  id: string;
  torre: string;
  nivel: string;
  numero: string;
  tipo: string;
  metros: string;
  parqueo: string;
  nivelParqueo: string;
  habitaciones: string;
}

export interface StoredUnit {
  name: string;
  torre: string;
  nivel: number;
  numero: string;
  tipo: string;
  areaM2: string;
  parqueo: string;
  nivelParqueo: string;
  habitaciones: number;
  sourceId: string | null;
  sourceNumero: string | null;
  sourceNivel: number | null;
}

const RENAMED_PARKING = new Set(["143", "144", "145", "146"]);

export function storeInventoryRow(input: InventoryInput): StoredUnit | { error: string } {
  const nivel = Number(input.nivel);
  const habitaciones = Number(input.habitaciones);
  const area = Number(input.metros);
  if (!Number.isInteger(nivel)) return { error: "Nivel inválido" };
  if (!Number.isInteger(habitaciones)) return { error: "Habitaciones inválidas" };
  if (!Number.isFinite(area)) return { error: "MTS² inválido" };
  if (input.torre.length === 0) return { error: "Torre vacía" };
  if (input.id.length === 0) return { error: "ID vacío" };

  let name = input.id;
  let numero = input.numero;
  let storedNivel = nivel;
  let sourceId: string | null = null;
  let sourceNumero: string | null = null;
  let sourceNivel: number | null = null;

  if (
    input.torre === "E" &&
    nivel === 4 &&
    RENAMED_PARKING.has(input.parqueo) &&
    (input.id === "E504" || input.id === "E505" || input.id === "E506" || input.id === "E507")
  ) {
    const next = String(Number(input.numero) - 100);
    name = `E${next}`;
    numero = next;
    sourceId = input.id;
    sourceNumero = input.numero;
  }

  if (input.id === "A607" && nivel === 5) {
    storedNivel = 6;
    sourceNivel = 5;
  }

  return {
    name,
    torre: input.torre,
    nivel: storedNivel,
    numero,
    tipo: input.tipo,
    areaM2: area.toString(),
    parqueo: input.parqueo,
    nivelParqueo: input.nivelParqueo,
    habitaciones,
    sourceId,
    sourceNumero,
    sourceNivel,
  };
}
