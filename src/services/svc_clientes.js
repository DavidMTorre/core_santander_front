import api, { endpointNoDisponible } from './svc_api.js'

/**
 * GET /buro/{cliente_id} — reporte de buró del cliente (Core Santander).
 *
 * Mapeo de campos: codcliente / pkcliente → cliente_id (UUID).
 *
 * @param {string} clienteId UUID del cliente.
 * @returns {Promise<{calificacion_sbs:string, entidades_con_deuda:number,
 *   deuda_total_pen:number, dias_mayor_mora:number, inhabilitado:boolean}>}
 */
export async function getBuro(clienteId) {
  const { data } = await api.get(`/buro/${clienteId}`)
  return data
}

/*
 * SIN EQUIVALENTE: el Core Santander no expone un maestro de clientes
 * (GET /clientes/{id}). Se conserva el export para no romper imports; la
 * pantalla que lo use se ajustará en el siguiente paso.
 */
export const getCliente = () => endpointNoDisponible('getCliente')
