import { endpointNoDisponible } from './svc_api.js'

/**
 * Módulo de Ahorros del backend anterior (Banco Andino).
 *
 * SIN EQUIVALENTE en el Core Santander → desactivado para no llamar a endpoints
 * inventados (/ahorros/*). Se conservan los nombres exportados para no romper
 * imports de pantallas; decidiremos su destino en el siguiente paso.
 */
export const getResumenAgencia = () => endpointNoDisponible('getResumenAgencia')
export const getCuentasCliente = () => endpointNoDisponible('getCuentasCliente')
export const getCuentaDetalle = () => endpointNoDisponible('getCuentaDetalle')
