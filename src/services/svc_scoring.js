import { endpointNoDisponible } from './svc_api.js'

/**
 * Scoring de 100 puntos del backend anterior (Banco Andino, POST /scoring/evaluar).
 *
 * SIN EQUIVALENTE en el Core Santander → desactivado. En esta API la evaluación
 * automática vive en GET /preevaluacion/{solicitud_id} (ver `getPreevaluacion`
 * en svc_solicitudes.js). Se conserva el export para no romper imports.
 */
export const evaluarScoring = () => endpointNoDisponible('evaluarScoring')
