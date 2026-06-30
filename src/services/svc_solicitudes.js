import api, { endpointNoDisponible } from './svc_api.js'

/**
 * Flujo del comité de crédito (Core Santander). Todas las rutas requieren JWT;
 * el interceptor de svc_api lo inyecta automáticamente.
 *
 * Mapeo de campos respecto al backend anterior (Banco Andino):
 *   codsolicitud / pksolicitud   → id (UUID)
 *   numerosolicitud              → numero_expediente
 *   pkcliente / codcliente       → cliente_id (UUID)
 *   monto / capital              → monto_solicitado
 *   plazo                        → plazo_meses
 *   pksolicitudestado (numérico) → estado (string: 'enviado', ...)
 *   cuota                        → cuota_estimada
 *   fecregistro                  → created_at
 */

/**
 * GET /comite/solicitudes?estado=  — bandeja del comité.
 * @param {{estado?:string}} [opts] filtro opcional de estado (p. ej. 'enviado').
 * @returns {Promise<Array<{id:string, numero_expediente:string, cliente_id:string,
 *   monto_solicitado:number, plazo_meses:number, estado:string,
 *   cuota_estimada:number, created_at:string}>>}
 */
export async function listarSolicitudes({ estado } = {}) {
  const params = {}
  if (estado != null && estado !== '') params.estado = estado
  const { data } = await api.get('/comite/solicitudes', { params })
  return data
}

/**
 * GET /comite/{solicitud_id}/sugerencia — sugerencia automática del comité.
 * @param {string} solicitudId
 * @returns {Promise<{sugerencia:string, motivo:string, monto_sugerido:number}>}
 */
export async function getSugerencia(solicitudId) {
  const { data } = await api.get(`/comite/${solicitudId}/sugerencia`)
  return data
}

/**
 * GET /preevaluacion/{solicitud_id} — veredicto/puntaje + buró embebido.
 * @param {string} solicitudId
 * @returns {Promise<{veredicto:string, puntaje:number, disponible:number,
 *   ratio_cuota:number, buro:Object}>}
 */
export async function getPreevaluacion(solicitudId) {
  const { data } = await api.get(`/preevaluacion/${solicitudId}`)
  return data
}

/**
 * POST /comite/{solicitud_id}/resolver — resuelve la solicitud.
 * @param {string} solicitudId
 * @param {{decision:'aprobado'|'condicionado'|'rechazado', monto_aprobado?:number,
 *   motivo_rechazo?:string, condicion_adicional?:string}} body
 */
export async function resolverSolicitud(solicitudId, body) {
  const { data } = await api.post(`/comite/${solicitudId}/resolver`, body)
  return data
}

/**
 * POST /desembolso/{solicitud_id} — genera el desembolso de una solicitud aprobada.
 * @param {string} solicitudId
 * @param {{fecha_desembolso?:string, dia_pago?:number}} [body]
 */
export async function desembolsarSolicitud(solicitudId, body = {}) {
  const { data } = await api.post(`/desembolso/${solicitudId}`, body)
  return data
}

/* ──────────────────────────────────────────────────────────────────────────
 * SIN EQUIVALENTE en el Core Santander (funciones del backend anterior).
 * Desactivadas para no llamar a endpoints inventados. Se conservan los nombres
 * exportados para no romper imports de pantallas; se ajustarán en el siguiente
 * paso, cuando reconectemos cada pantalla.
 * ──────────────────────────────────────────────────────────────────────────*/
export const crearSolicitud = () => endpointNoDisponible('crearSolicitud')
export const getResumenSolicitudes = () => endpointNoDisponible('getResumenSolicitudes')
export const getSolicitud = () => endpointNoDisponible('getSolicitud')
export const registrarOpinion = () => endpointNoDisponible('registrarOpinion')
export const enviarComite = () => endpointNoDisponible('enviarComite')
export const getCronogramaSolicitud = () => endpointNoDisponible('getCronogramaSolicitud')
export const registrarIngreso = () => endpointNoDisponible('registrarIngreso')
export const registrarEvaluacion = () => endpointNoDisponible('registrarEvaluacion')
