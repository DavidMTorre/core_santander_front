import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { ArrowLeft, AlertTriangle, CheckCircle2, Banknote } from 'lucide-react'
import {
  listarSolicitudes,
  getSugerencia,
  getPreevaluacion,
  resolverSolicitud,
  desembolsarSolicitud,
} from '../services/svc_solicitudes.js'
import { getBuro } from '../services/svc_clientes.js'
import Loader from '../components/ui/Loader.jsx'
import EstadoComite, { esFinal } from '../components/ui/EstadoComite.jsx'
import { money, num } from '../utils/format.js'

const ROJO = '#EC0000'

// Calificación SBS → clase de semáforo (NORMAL bien → PÉRDIDA crítico).
const SBS_BADGE = {
  NORMAL: 'badge--verde',
  CPP: 'badge--amarillo',
  DEFICIENTE: 'badge--amarillo',
  DUDOSO: 'badge--rojo',
  PERDIDA: 'badge--rojo',
}
const sbsClase = (cal) => SBS_BADGE[String(cal || '').toUpperCase()] || 'badge--neutral'

// Veredicto de pre-evaluación → clase de semáforo.
const veredictoClase = (v) =>
  String(v || '').toUpperCase() === 'APTO' ? 'badge--verde' : 'badge--amarillo'

// Sugerencia automática → clase + etiqueta legible.
const SUGERENCIA = {
  aprobado: { label: 'Aprobar', clase: 'badge--verde' },
  rechazado: { label: 'Rechazar', clase: 'badge--rojo' },
  revisar_comite: { label: 'Revisar en comité', clase: 'badge--amarillo' },
}
const sugerenciaCfg = (s) =>
  SUGERENCIA[String(s || '').toLowerCase()] || { label: s || '—', clase: 'badge--neutral' }

// Ratio de cuota → porcentaje legible (tolera escala 0–1 o 0–100).
function ratioPct(v) {
  const n = Number(v)
  if (Number.isNaN(n)) return '—'
  return `${(n <= 1 ? n * 100 : n).toFixed(1)}%`
}

function mensajeError(err, fallback) {
  return err.response?.data?.detail || err.message || fallback
}

export default function SolicitudDetallePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [solicitud, setSolicitud] = useState(location.state?.solicitud || null)
  const [buro, setBuro] = useState(null)
  const [preev, setPreev] = useState(null)
  const [sugerencia, setSugerencia] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState(null) // aviso de resultado de una acción
  const [accionLoading, setAccionLoading] = useState(false)
  const [desembolso, setDesembolso] = useState(null) // respuesta del desembolso

  // Formulario de acción actualmente abierto (condicionar, rechazar o ninguno).
  const [modo, setModo] = useState(null)
  const [montoAprobado, setMontoAprobado] = useState('')
  const [condicion, setCondicion] = useState('')
  const [motivoRechazo, setMotivoRechazo] = useState('')
  const [fechaDesembolso, setFechaDesembolso] = useState('')
  const [diaPago, setDiaPago] = useState('')

  // No hay GET de una solicitud individual → la ubicamos en la bandeja por id.
  const buscarSolicitud = useCallback(async () => {
    const lista = await listarSolicitudes({})
    return (lista || []).find((s) => String(s.id) === String(id)) || null
  }, [id])

  const cargarTodo = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const base = await buscarSolicitud()
      if (!base) {
        setError('Solicitud no encontrada.')
        return
      }
      setSolicitud(base)
      // Buró + pre-evaluación + sugerencia en paralelo (cada uno tolera fallo).
      const [b, p, s] = await Promise.allSettled([
        base.cliente_id ? getBuro(base.cliente_id) : Promise.resolve(null),
        getPreevaluacion(id),
        getSugerencia(id),
      ])
      const preevVal = p.status === 'fulfilled' ? p.value : null
      setPreev(preevVal)
      setSugerencia(s.status === 'fulfilled' ? s.value : null)
      // El buró puede venir embebido en la pre-evaluación como respaldo.
      setBuro(
        b.status === 'fulfilled' && b.value ? b.value : preevVal?.buro ?? null,
      )
    } catch (err) {
      setError(mensajeError(err, 'Error al cargar el expediente.'))
    } finally {
      setLoading(false)
    }
  }, [buscarSolicitud, id])

  useEffect(() => {
    cargarTodo()
  }, [cargarTodo])

  // Ejecuta una acción, muestra el resultado y refresca el estado de la solicitud.
  async function ejecutar(fn, okTexto) {
    setAccionLoading(true)
    setAviso(null)
    try {
      const res = await fn()
      setAviso({ tipo: 'ok', texto: okTexto(res) })
      setModo(null)
      const base = await buscarSolicitud()
      if (base) setSolicitud(base)
      return res
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeError(err, 'No se pudo completar la acción.') })
      return null
    } finally {
      setAccionLoading(false)
    }
  }

  const aprobar = () =>
    ejecutar(() => resolverSolicitud(id, { decision: 'aprobado' }), () => 'Solicitud aprobada.')

  function condicionar() {
    const monto = Number(montoAprobado)
    if (!monto || monto <= 0) {
      setAviso({ tipo: 'error', texto: 'Ingresa un monto aprobado válido.' })
      return
    }
    if (solicitud && monto >= Number(solicitud.monto_solicitado)) {
      setAviso({ tipo: 'error', texto: 'El monto aprobado debe ser menor al solicitado.' })
      return
    }
    ejecutar(
      () =>
        resolverSolicitud(id, {
          decision: 'condicionado',
          monto_aprobado: monto,
          condicion_adicional: condicion.trim() || undefined,
        }),
      () => 'Solicitud condicionada.',
    )
  }

  function rechazar() {
    if (!motivoRechazo.trim()) {
      setAviso({ tipo: 'error', texto: 'Indica el motivo del rechazo.' })
      return
    }
    ejecutar(
      () => resolverSolicitud(id, { decision: 'rechazado', motivo_rechazo: motivoRechazo.trim() }),
      () => 'Solicitud rechazada.',
    )
  }

  function desembolsar() {
    const body = {}
    if (fechaDesembolso) body.fecha_desembolso = fechaDesembolso
    if (diaPago) body.dia_pago = Number(diaPago)
    ejecutar(
      async () => {
        const res = await desembolsarSolicitud(id, body)
        setDesembolso(res)
        return res
      },
      () => 'Desembolso generado.',
    )
  }

  if (loading) {
    return (
      <div className="card">
        <Loader texto="Cargando expediente…" />
      </div>
    )
  }
  if (error) {
    return (
      <div>
        <button className="btn btn--ghost" onClick={() => navigate('/solicitudes')}>
          <ArrowLeft size={15} style={{ verticalAlign: '-2px' }} /> Solicitudes
        </button>
        <div className="alert alert--error" style={{ marginTop: 16 }}>
          {String(error)}
        </div>
      </div>
    )
  }
  if (!solicitud) return null

  const estado = solicitud.estado
  const final = esFinal(estado)
  const puedeDesembolsar = ['aprobado', 'condicionado'].includes(
    String(estado || '').toLowerCase(),
  )

  const datos = [
    ['N.º expediente', solicitud.numero_expediente],
    ['Monto solicitado', money(solicitud.monto_solicitado)],
    ['Plazo', `${num(solicitud.plazo_meses)} meses`],
    ['Cuota estimada', money(solicitud.cuota_estimada)],
    ['Destino', solicitud.destino ?? '—'],
    ['Garantía', solicitud.garantia ?? '—'],
  ]

  return (
    <div>
      <button className="btn btn--ghost" onClick={() => navigate('/solicitudes')}>
        <ArrowLeft size={15} style={{ verticalAlign: '-2px' }} /> Solicitudes
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 16, flexWrap: 'wrap' }}>
        <h1 className="page-title" style={{ margin: 0 }}>
          Expediente {solicitud.numero_expediente}
        </h1>
        <EstadoComite estado={estado} />
      </div>

      {aviso && (
        <div className={`alert ${aviso.tipo === 'ok' ? 'alert--info' : 'alert--error'}`}>
          {aviso.texto}
        </div>
      )}

      <div className="grid grid-2" style={{ marginTop: 8 }}>
        {/* ── Datos de la solicitud ── */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Datos de la solicitud</h3>
          <ul className="detalle-list">
            {datos.map(([k, v]) => (
              <li key={k}>
                <span>{k}</span>
                <span>
                  <strong>{v ?? '—'}</strong>
                </span>
              </li>
            ))}
            <li>
              <span>Estado actual</span>
              <span>
                <EstadoComite estado={estado} />
              </span>
            </li>
          </ul>
        </div>

        {/* ── Buró ── */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Buró de crédito</h3>
          {buro ? (
            <>
              {buro.inhabilitado && (
                <div
                  className="alert alert--error"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}
                >
                  <AlertTriangle size={18} /> Cliente INHABILITADO en el sistema financiero.
                </div>
              )}
              <ul className="detalle-list">
                <li>
                  <span>Calificación SBS</span>
                  <span>
                    <span className={`badge ${sbsClase(buro.calificacion_sbs)}`}>
                      {buro.calificacion_sbs || '—'}
                    </span>
                  </span>
                </li>
                <li>
                  <span>Entidades con deuda</span>
                  <span>
                    <strong>{num(buro.entidades_con_deuda)}</strong>
                  </span>
                </li>
                <li>
                  <span>Deuda total</span>
                  <span>
                    <strong>{money(buro.deuda_total_pen)}</strong>
                  </span>
                </li>
                <li>
                  <span>Días de mayor mora</span>
                  <span>
                    <strong>{num(buro.dias_mayor_mora)}</strong>
                  </span>
                </li>
              </ul>
            </>
          ) : (
            <p className="page-subtitle">Sin datos de buró disponibles.</p>
          )}
        </div>

        {/* ── Pre-evaluación ── */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Pre-evaluación</h3>
          {preev ? (
            <ul className="detalle-list">
              <li>
                <span>Veredicto</span>
                <span>
                  <span className={`badge ${veredictoClase(preev.veredicto)}`}>
                    {preev.veredicto || '—'}
                  </span>
                </span>
              </li>
              <li>
                <span>Puntaje</span>
                <span>
                  <strong>{num(preev.puntaje)}</strong>
                </span>
              </li>
              <li>
                <span>Disponible</span>
                <span>
                  <strong>{money(preev.disponible)}</strong>
                </span>
              </li>
              <li>
                <span>Ratio de cuota</span>
                <span>
                  <strong>{ratioPct(preev.ratio_cuota)}</strong>
                </span>
              </li>
            </ul>
          ) : (
            <p className="page-subtitle">Sin pre-evaluación disponible.</p>
          )}
        </div>

        {/* ── Sugerencia automática ── */}
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Sugerencia automática</h3>
          {sugerencia ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span className={`badge ${sugerenciaCfg(sugerencia.sugerencia).clase}`}>
                  {sugerenciaCfg(sugerencia.sugerencia).label}
                </span>
                {sugerencia.monto_sugerido != null && (
                  <span className="page-subtitle">
                    Monto sugerido: <strong>{money(sugerencia.monto_sugerido)}</strong>
                  </span>
                )}
              </div>
              {sugerencia.motivo && <p style={{ margin: '0 0 10px' }}>{sugerencia.motivo}</p>}
              <p className="page-subtitle" style={{ fontSize: 12, margin: 0 }}>
                Recomendación automática del sistema. La decisión final la toma el comité.
              </p>
            </>
          ) : (
            <p className="page-subtitle">Sin sugerencia disponible.</p>
          )}
        </div>
      </div>

      {/* ── Resolución del comité ── */}
      <div className="card" style={{ marginTop: 16, borderTop: `3px solid ${ROJO}` }}>
        <h3 style={{ marginTop: 0 }}>Resolución del comité</h3>

        {final ? (
          <p className="page-subtitle">
            La solicitud está en estado <strong>{estado}</strong>. No admite nuevas acciones de
            resolución.
          </p>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn" disabled={accionLoading} onClick={aprobar}>
                Aprobar
              </button>
              <button
                className="btn btn--ghost"
                disabled={accionLoading}
                onClick={() => setModo(modo === 'condicionar' ? null : 'condicionar')}
              >
                Condicionar
              </button>
              <button
                className="btn btn--ghost"
                disabled={accionLoading}
                style={{ color: ROJO, borderColor: ROJO }}
                onClick={() => setModo(modo === 'rechazar' ? null : 'rechazar')}
              >
                Rechazar
              </button>
            </div>

            {modo === 'condicionar' && (
              <div className="card" style={{ background: 'var(--c-bg)', marginTop: 12 }}>
                <div className="field">
                  <label htmlFor="monto-aprobado">
                    Monto aprobado (menor a {money(solicitud.monto_solicitado)})
                  </label>
                  <input
                    id="monto-aprobado"
                    type="number"
                    step="0.01"
                    value={montoAprobado}
                    onChange={(e) => setMontoAprobado(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div className="field" style={{ marginTop: 8 }}>
                  <label htmlFor="condicion-adicional">Condición adicional</label>
                  <input
                    id="condicion-adicional"
                    type="text"
                    value={condicion}
                    onChange={(e) => setCondicion(e.target.value)}
                    placeholder="Ej. Presentar aval / garantía adicional…"
                  />
                </div>
                <button
                  className="btn"
                  disabled={accionLoading}
                  style={{ marginTop: 10 }}
                  onClick={condicionar}
                >
                  Confirmar condicionamiento
                </button>
              </div>
            )}

            {modo === 'rechazar' && (
              <div className="card" style={{ background: 'var(--c-bg)', marginTop: 12 }}>
                <div className="field">
                  <label htmlFor="motivo-rechazo">Motivo del rechazo</label>
                  <input
                    id="motivo-rechazo"
                    type="text"
                    value={motivoRechazo}
                    onChange={(e) => setMotivoRechazo(e.target.value)}
                    placeholder="Justificación del rechazo…"
                  />
                </div>
                <button
                  className="btn"
                  disabled={accionLoading}
                  style={{ marginTop: 10, background: ROJO }}
                  onClick={rechazar}
                >
                  Confirmar rechazo
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Desembolso ── */}
      {puedeDesembolsar && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>
            <Banknote size={18} style={{ verticalAlign: '-3px' }} /> Desembolso
          </h3>

          {desembolso ? (
            <div className="alert alert--info" style={{ borderLeft: `4px solid ${ROJO}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 8 }}>
                <CheckCircle2 size={18} /> Desembolso confirmado
              </div>
              <ul className="detalle-list">
                <li>
                  <span>Número de crédito</span>
                  <span>
                    <strong>
                      {desembolso.numero_credito ??
                        desembolso.numero_expediente ??
                        desembolso.codigo_credito ??
                        desembolso.credito_id ??
                        '—'}
                    </strong>
                  </span>
                </li>
                <li>
                  <span>Cuota mensual</span>
                  <span>
                    <strong>{money(desembolso.cuota_mensual ?? desembolso.cuota)}</strong>
                  </span>
                </li>
                <li>
                  <span>Total de cuotas</span>
                  <span>
                    <strong>
                      {desembolso.total_cuotas ??
                        desembolso.numero_cuotas ??
                        desembolso.plazo_meses ??
                        '—'}
                    </strong>
                  </span>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <p className="page-subtitle" style={{ marginTop: 0 }}>
                Genera el crédito a partir de la solicitud {estado}.
              </p>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="fecha-desembolso">Fecha de desembolso</label>
                  <input
                    id="fecha-desembolso"
                    type="date"
                    value={fechaDesembolso}
                    onChange={(e) => setFechaDesembolso(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="dia-pago">Día de pago (1–28)</label>
                  <input
                    id="dia-pago"
                    type="number"
                    min="1"
                    max="28"
                    value={diaPago}
                    onChange={(e) => setDiaPago(e.target.value)}
                    placeholder="Ej. 15"
                  />
                </div>
              </div>
              <button
                className="btn"
                disabled={accionLoading}
                style={{ marginTop: 12 }}
                onClick={desembolsar}
              >
                Desembolsar
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
