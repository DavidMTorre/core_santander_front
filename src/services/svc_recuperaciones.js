import { endpointNoDisponible } from './svc_api.js'

/**
 * Módulo de Recuperaciones / Mora del backend anterior (Banco Andino).
 *
 * SIN EQUIVALENTE en el Core Santander → desactivado para no llamar a endpoints
 * inventados (/recuperaciones/*). Se conservan los nombres exportados para no
 * romper imports de pantallas; decidiremos su destino en el siguiente paso.
 */
export const getResumenMora = () => endpointNoDisponible('getResumenMora')
export const getCarteraMora = () => endpointNoDisponible('getCarteraMora')
export const getTiposGestion = () => endpointNoDisponible('getTiposGestion')
export const registrarGestion = () => endpointNoDisponible('registrarGestion')
export const getGestiones = () => endpointNoDisponible('getGestiones')
export const pasarJudicial = () => endpointNoDisponible('pasarJudicial')
export const castigarCredito = () => endpointNoDisponible('castigarCredito')
