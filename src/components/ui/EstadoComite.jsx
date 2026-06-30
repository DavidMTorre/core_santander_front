/**
 * Badge del estado de una solicitud del comité (Core Santander).
 * Reutiliza las clases de semáforo existentes (.badge--*).
 */
const MAP = {
  enviado: { label: 'Enviado', clase: 'badge--amarillo' },
  aprobado: { label: 'Aprobado', clase: 'badge--verde' },
  condicionado: { label: 'Condicionado', clase: 'badge--amarillo' },
  rechazado: { label: 'Rechazado', clase: 'badge--rojo' },
  desembolsado: { label: 'Desembolsado', clase: 'badge--verde' },
}

/** Estados terminales: ya no admiten acciones de resolución. */
export const ESTADOS_FINALES = ['aprobado', 'condicionado', 'rechazado', 'desembolsado']

/** ¿La solicitud está en un estado final (sin acciones de resolución)? */
export function esFinal(estado) {
  return ESTADOS_FINALES.includes(String(estado || '').toLowerCase())
}

export default function EstadoComite({ estado }) {
  const cfg = MAP[String(estado || '').toLowerCase()] || {
    label: estado || '—',
    clase: 'badge--neutral',
  }
  return <span className={`badge ${cfg.clase}`}>{cfg.label}</span>
}
