// backend/src/departamentoia/IAbrow.ts
// -------------------------------------------------------------
//  IAbrow — IA‑MIA (Clasificación superficial con evaluación)
//  Constitución 2.2 — Tipos internos correctos
// -------------------------------------------------------------

import type {
  MiaSuciaNote,
  MiaNotaRol,
  MiaSuciaCapas
} from "../dev/types/backend.types.js";

import type { NotaEvaluada } from "./IAEvaluator.js";

// -------------------------------------------------------------
//  Clase IA — Clasificación superficial basada en evaluación
// -------------------------------------------------------------
export class IAbrow {

  // -----------------------------------------------------------
  //  CLASIFICACIÓN SOBERANA (BASE / ACOMPANAMIENTO / RUIDO)
  //  Redirigida según Constitución 2.2
  //  Sin cambiar versiones ni estructura
  // -----------------------------------------------------------
  private clasificarNota(n: NotaEvaluada): MiaNotaRol {
    const pc = n.pitchClass;

    // BASE — fundamentales (I, IV, V)
    if (pc === 0 || pc === 5 || pc === 7) {
      return "BASE";
    }

    // ACOMPANAMIENTO — diatónicas no fundamentales
    if (pc === 2 || pc === 4 || pc === 9 || pc === 11) {
      return "ACOMPANAMIENTO";
    }

    // RUIDO — cromáticas o tensionales
    return "RUIDO";
  }

  // ⭐ Recibe NotaEvaluada[], NO InternalMidiNote[]
  private etiquetar(notes: NotaEvaluada[]): MiaSuciaNote[] {
    return notes.map<MiaSuciaNote>(n => {
      const role = this.clasificarNota(n);

      return {
        ...n, // incluye id, pitch, startTime, duration, velocity, pitchClass, channel
        role,
        inScale: role !== "RUIDO",
        valid: role !== "RUIDO",
        tags: [n.tipo] // mantenemos el micro‑tipo como tag informativo
      };
    });
  }

  public procesar(notes: NotaEvaluada[]): MiaSuciaNote[] {
    return this.etiquetar(notes);
  }
}

// -------------------------------------------------------------
//  API oficial: clasificar notas superficialmente
// -------------------------------------------------------------
export function IAbrow_clasificarNotas(
  notes: NotaEvaluada[]
): MiaSuciaNote[] {
  const ia = new IAbrow();
  return ia.procesar(notes);
}

// -------------------------------------------------------------
//  API oficial: clasificar capas
// -------------------------------------------------------------
export function IAbrow_clasificarCapas(
  notes: MiaSuciaNote[]
): MiaSuciaCapas {
  return {
    BASE: notes.filter(n => n.role === "BASE"),
    ACOMPANAMIENTO: notes.filter(n => n.role === "ACOMPANAMIENTO"),
    RUIDO: notes.filter(n => n.role === "RUIDO")
  };
}