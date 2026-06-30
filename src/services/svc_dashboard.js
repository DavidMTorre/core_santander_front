import { endpointNoDisponible } from './svc_api.js'

/**
 * Dashboard analítico del backend anterior (Banco Andino).
 *
 * SIN EQUIVALENTE en el Core Santander → desactivado para no llamar a endpoints
 * inventados (/dashboard/kpis, /productividad-asesores, /evolucion-historica,
 * /desembolsos). Se conservan los nombres exportados para no romper imports.
 */
export const getKpis = () => endpointNoDisponible('getKpis')
export const getProductividad = () => endpointNoDisponible('getProductividad')
export const getEvolucionHistorica = () => endpointNoDisponible('getEvolucionHistorica')
export const getDesembolsos = () => endpointNoDisponible('getDesembolsos')
