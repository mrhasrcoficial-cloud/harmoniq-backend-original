// -------------------------------------------------------------
//  CLASIFICAR NOTAS POR CAPA — Constitución 2.2
//  Usa los roles soberanos asignados por IAbrow
//  NO reasigna capas según tramos
//  NO muta notas
// -------------------------------------------------------------

import type { ContractMidiNote } from "../contracts/mia-sucia.contract.js";

type NombreCapa = "BASE" | "ACOMPANAMIENTO" | "RUIDO";

export function clasificarNotasPorCapa(
  notas: ContractMidiNote[]
) {
  const resultado: Record<NombreCapa, ContractMidiNote[]> = {
    BASE: [],
    ACOMPANAMIENTO: [],
    RUIDO: []
  };

  // ⭐ Constitución 2.2:
  //    La capa se determina por el rol soberano de la nota,
  //    NO por los tramos del cubo.
  for (const nota of notas) {
    const role = nota.role as NombreCapa;

    if (role === "BASE") {
      resultado.BASE.push(nota);
      continue;
    }

    if (role === "ACOMPANAMIENTO") {
      resultado.ACOMPANAMIENTO.push(nota);
      continue;
    }

    if (role === "RUIDO") {
      resultado.RUIDO.push(nota);
      continue;
    }

    // ⭐ Fallback constitucional (no debería ocurrir)
    resultado.ACOMPANAMIENTO.push(nota);
  }

  return resultado;
}