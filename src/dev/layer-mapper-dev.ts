// -------------------------------------------------------------
//  LayerMapper — Versión Constitucional 3.2
//  Calibración fina de BASE / ACOMPANAMIENTO / RUIDO
//  NO reasigna roles soberanos
//  NO muta notas
// -------------------------------------------------------------

import type { MiaSuciaNote, MiaSuciaCapas } from "./types/backend.types.js";

// -------------------------------------------------------------
//  Ministerio de Capas — Función oficial
//  Constitución 3.2: NO reinterpretar roles
// -------------------------------------------------------------
export function layerMapper(notes: MiaSuciaNote[]): MiaSuciaCapas {

  const BASE: MiaSuciaNote[] = [];
  const ACOMPANAMIENTO: MiaSuciaNote[] = [];
  const RUIDO: MiaSuciaNote[] = [];

  for (const n of notes) {

    // ⭐ Respeto absoluto del rol soberano asignado por IAbrow
    if (n.role === "BASE") {
      BASE.push(n);
      continue;
    }

    if (n.role === "ACOMPANAMIENTO") {
      ACOMPANAMIENTO.push(n);
      continue;
    }

    if (n.role === "RUIDO") {
      RUIDO.push(n);
      continue;
    }

    // ⭐ Fallback constitucional (no debería ocurrir)
    ACOMPANAMIENTO.push(n);
  }

  return { BASE, ACOMPANAMIENTO, RUIDO };
}