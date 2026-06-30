import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw, ChevronRight } from 'lucide-react'
import { listarSolicitudes } from '../services/svc_solicitudes.js'
import Loader from '../components/ui/Loader.jsx'
import EstadoComite from '../components/ui/EstadoComite.jsx'
import { money, num, fecha } from '../utils/format.js'

// Filtro por estado del comité. '' = todos.
const FILTROS = [
  { v: '', label: 'Todos' },
  { v: 'enviado', label: 'Enviado' },
  { v: 'aprobado', label: 'Aprobado' },
  { v: 'condicionado', label: 'Condicionado' },
  { v: 'rechazado', label: 'Rechazado' },
  { v: 'desembolsado', label: 'Desembolsado' },
]

function mensajeError(err) {
  return (
    err.response?.data?.detail ||
    err.message ||
    'No se pudieron cargar las solicitudes.'
  )
}

export default function SolicitudesBandejaPage() {
  const navigate = useNavigate()
  const [estado, setEstado] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const cargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listarSolicitudes({ estado: estado || undefined })
      setItems(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setLoading(false)
    }
  }, [estado])

  useEffect(() => {
    cargar()
  }, [cargar])

  return (
    <div>
      <h1 className="page-title">Solicitudes de crédito</h1>
      <p className="page-subtitle">
        Panel del comité · revisa, resuelve y desembolsa los expedientes recibidos.
      </p>

      {/* Filtros */}
      <div
        className="card"
        style={{ marginBottom: 16, display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}
      >
        <div className="field" style={{ minWidth: 220 }}>
          <label htmlFor="filtro-estado">Filtrar por estado</label>
          <select id="filtro-estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
            {FILTROS.map((f) => (
              <option key={f.label} value={f.v}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn--ghost" type="button" onClick={cargar} title="Refrescar">
          <RefreshCw size={15} style={{ verticalAlign: '-2px' }} /> Refrescar
        </button>
      </div>

      {/* Tabla */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading && (
          <div style={{ padding: 20 }}>
            <Loader texto="Cargando solicitudes…" />
          </div>
        )}
        {error && (
          <div className="alert alert--error" style={{ margin: 16 }}>
            {String(error)}
          </div>
        )}

        {!loading && !error && (
          <table className="tbl">
            <thead>
              <tr>
                <th>N.º expediente</th>
                <th className="num">Monto solicitado</th>
                <th className="num">Plazo</th>
                <th className="num">Cuota estimada</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th aria-label="Abrir" />
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr
                  key={s.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/solicitudes/${s.id}`, { state: { solicitud: s } })}
                >
                  <td>
                    <strong>{s.numero_expediente}</strong>
                  </td>
                  <td className="num">{money(s.monto_solicitado)}</td>
                  <td className="num">{num(s.plazo_meses)} m</td>
                  <td className="num">{money(s.cuota_estimada)}</td>
                  <td>
                    <EstadoComite estado={s.estado} />
                  </td>
                  <td>{fecha(s.created_at)}</td>
                  <td className="num">
                    <ChevronRight size={16} style={{ color: 'var(--c-primary)' }} />
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="page-subtitle" style={{ padding: 20 }}>
                    No hay solicitudes en este filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <p className="page-subtitle" style={{ fontSize: 12, marginTop: 8 }}>
        {items.length} solicitud(es). Haz clic en una fila para abrir el expediente.
      </p>
    </div>
  )
}
