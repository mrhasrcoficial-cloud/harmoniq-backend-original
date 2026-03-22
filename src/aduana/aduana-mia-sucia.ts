// backend/src/dev/aduana/aduana-mia-sucia.ts
// -------------------------------------------------------------
//  ADUANA MIA SUCIA — Constitución 2.2 (Alineado a SUPREMO)
// -------------------------------------------------------------
//  ⚠️ IMPORTANTE — CAMINO B:
//  Esta NO es la validación constitucional oficial del contrato.
//  Esa vive en: dev/validar-mia-sucia.ts
//
//  La Aduana es un órgano de CONTROL PROFUNDO:
//    - Revisa más estrictamente
//    - Lanza errores si algo está mal
//    - No define identidad del MIA SUCIA
//    - No reemplaza al validador oficial
//    - No participa en el pipeline soberano
//
//  Su función es AUDITAR, no IDENTIFICAR.
// -------------------------------------------------------------

import type { MiaSucia } from "../contracts/mia-sucia.contract.js";
import type { MiaCubo, MiaCapa, PMSmiaTramo } from "../dev/types/mia.types.js";

// Tipo de sello emitido por la Aduana Backend
export interface SelloAduanaBackend {
  ok: boolean;
  totalNotes: number;
  signature: "aduana-backend-1.4.1";
  timestamp: number;
}

// -------------------------------------------------------------
//  VALIDACIÓN PRINCIPAL (ADUANA, NO CONSTITUCIONAL)
// -------------------------------------------------------------
export function validarMiaSucia(mia: MiaSucia): SelloAduanaBackend {
  if (mia.version !== "1.0") {
    throw new Error("Aduana Backend: Versión MIA SUCIA inválida.");
  }

  // Validar cubo soberano
  validarCubo(mia.cubo);

  // Metadata física requerida por SUPREMO
  if (typeof mia.bpmDetectado !== "number") {
    throw new Error("Aduana Backend: bpmDetectado inválido.");
  }
  if (typeof mia.ppq !== "number") {
    throw new Error("Aduana Backend: ppq inválido.");
  }
  if (typeof mia.duracion !== "number") {
    throw new Error("Aduana Backend: duracion inválida.");
  }

  // Totales opcionales
  if (mia.totalNotas !== undefined && typeof mia.totalNotas !== "number") {
    throw new Error("Aduana Backend: totalNotas inválido.");
  }
  if (mia.totalTramos !== undefined && typeof mia.totalTramos !== "number") {
    throw new Error("Aduana Backend: totalTramos inválido.");
  }

  // -------------------------------------------------------------
  // ⭐ Validación adicional (Constitución 2.2)
  // -------------------------------------------------------------
  validarNotasOriginales(mia.notasOriginales);
  validarNotasPorCapa(mia.notasPorCapa);

  return {
    ok: true,
    totalNotes: mia.totalNotas ?? 0,
    signature: "aduana-backend-1.4.1",
    timestamp: Date.now()
  };
}

// -------------------------------------------------------------
//  VALIDACIÓN DEL CUBO GEOGRÁFICO MIA SUCIA v1.0
// -------------------------------------------------------------
function validarCubo(cubo: MiaCubo) {
  if (!cubo || typeof cubo !== "object") {
    throw new Error("Aduana Backend: cubo inválido.");
  }
  if (cubo.version !== "1.0") {
    throw new Error("Aduana Backend: versión del cubo inválida.");
  }

  validarCapa(cubo.capas.BASE, "BASE");
  validarCapa(cubo.capas.ACOMPANAMIENTO, "ACOMPANAMIENTO");
  validarCapa(cubo.capas.RUIDO, "RUIDO");
}

// -------------------------------------------------------------
//  VALIDACIÓN DE UNA CAPA SOBERANA
// -------------------------------------------------------------
function validarCapa(capa: MiaCapa, nombre: string) {
  if (!capa || typeof capa !== "object") {
    throw new Error(`Aduana Backend: capa ${nombre} inválida.`);
  }
  if (capa.nombre !== nombre) {
    throw new Error(`Aduana Backend: nombre de capa ${nombre} inválido.`);
  }
  if (!Array.isArray(capa.tramos)) {
    throw new Error(`Aduana Backend: tramos de ${nombre} inválidos.`);
  }

  capa.tramos.forEach(t => validarTramo(t, nombre));
}

// -------------------------------------------------------------
//  VALIDACIÓN SUPERFICIAL DE UN TRAMO PMSmia
// -------------------------------------------------------------
function validarTramo(t: PMSmiaTramo, capaEsperada: string) {
  if (typeof t.alturaTexto !== "string" || t.alturaTexto.length === 0) {
    throw new Error("Aduana Backend: tramo.alturaTexto inválido.");
  }

  if (typeof t.pitch !== "number" || t.pitch < 0) {
    throw new Error("Aduana Backend: tramo.pitch inválido.");
  }

  if (typeof t.inicio !== "number" || t.inicio < 0) {
    throw new Error("Aduana Backend: tramo.inicio inválido.");
  }

  if (typeof t.fin !== "number" || t.fin < 0) {
    throw new Error("Aduana Backend: tramo.fin inválido.");
  }

  if (t.fin < t.inicio) {
    throw new Error("Aduana Backend: tramo.fin < tramo.inicio.");
  }

  if (t.capa !== capaEsperada) {
    throw new Error("Aduana Backend: tramo.capa no coincide con la capa contenedora.");
  }
}

// -------------------------------------------------------------
//  VALIDACIÓN DE NOTAS ORIGINALES
// -------------------------------------------------------------
function validarNotasOriginales(notas: any[]) {
  if (!Array.isArray(notas)) {
    throw new Error("Aduana Backend: notasOriginales debe ser un array.");
  }

  for (const n of notas) {
    if (typeof n.pitch !== "number") throw new Error("Aduana Backend: pitch inválido.");
    if (typeof n.startTime !== "number") throw new Error("Aduana Backend: startTime inválido.");
    if (typeof n.duration !== "number") throw new Error("Aduana Backend: duration inválido.");
    if (typeof n.velocity !== "number") throw new Error("Aduana Backend: velocity inválido.");
    if (typeof n.trackIndex !== "number") throw new Error("Aduana Backend: trackIndex inválido.");
    if (typeof n.channel !== "number") throw new Error("Aduana Backend: channel inválido.");

    if (!["BASE", "ACOMPANAMIENTO", "RUIDO"].includes(n.role)) {
      throw new Error("Aduana Backend: role inválido en notasOriginales.");
    }
  }
}

// -------------------------------------------------------------
//  VALIDACIÓN DE notasPorCapa (agrupación por rol soberano)
// -------------------------------------------------------------
function validarNotasPorCapa(notasPorCapa: any) {
  if (!notasPorCapa || typeof notasPorCapa !== "object") {
    throw new Error("Aduana Backend: notasPorCapa inválido.");
  }

  ["BASE", "ACOMPANAMIENTO", "RUIDO"].forEach(capa => {
    if (!Array.isArray(notasPorCapa[capa])) {
      throw new Error(`Aduana Backend: notasPorCapa.${capa} inválido.`);
    }

    notasPorCapa[capa].forEach((n: any) => {
      if (n.role !== capa) {
        throw new Error(`Aduana Backend: nota con role ${n.role} en capa ${capa}.`);
      }
    });
  });
}