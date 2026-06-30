import { Link, useLocation } from 'react-router-dom'
import { Inbox } from 'lucide-react'

/**
 * Navegación del panel del comité (mínima).
 * Solo se expone la bandeja de solicitudes; el logout vive en el Navbar.
 * Los módulos sin backend (dashboard, recuperaciones, ahorros, scoring,
 * cartera, clientes, alta de solicitudes) se retiraron del menú.
 */
const SECCIONES = [
  {
    titulo: 'Comité de crédito',
    items: [{ to: '/solicitudes', label: 'Solicitudes', Icon: Inbox }],
  },
]

export default function Sidebar() {
  const location = useLocation()

  return (
    <nav className="sidebar">
      {SECCIONES.map((sec) => (
        <div className="sidebar__section" key={sec.titulo}>
          <p className="sidebar__title">{sec.titulo}</p>
          {sec.items.map(({ to, label, Icon }) => (
            <Link
              key={label}
              to={to}
              className={'sidebar__link' + (location.pathname.startsWith(to) ? ' active' : '')}
            >
              <Icon size={18} strokeWidth={2.2} />
              {label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  )
}
