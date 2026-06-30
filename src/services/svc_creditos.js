import { endpointNoDisponible } from './svc_api.js'

/**
 * Módulo de créditos / cartera del backend anterior (Banco Andino).
 *
 * SIN EQUIVALENTE en el Core Santander → desactivado para no llamar a endpoints
 * inventados (/creditos/cartera, /creditos/{id}, /cronograma, /productos).
 * Se conservan los nombres exportados para no romper imports de pantallas;
 * decidiremos qué hacer con esas pantallas en el siguiente paso.
 */
export const getCartera = () => endpointNoDisponible('getCartera')
export const getCreditoDetalle = () => endpointNoDisponible('getCreditoDetalle')
export const getCronograma = () => endpointNoDisponible('getCronograma')
export const getProductos = () => endpointNoDisponible('getProductos')
