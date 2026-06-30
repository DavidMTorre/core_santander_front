import { Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute from './components/layout/PrivateRoute.jsx'
import Navbar from './components/layout/Navbar.jsx'
import Sidebar from './components/layout/Sidebar.jsx'

import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SolicitudesBandejaPage from './pages/SolicitudesBandejaPage.jsx'
import SolicitudDetallePage from './pages/SolicitudDetallePage.jsx'

/*
 * Páginas SIN backend en el Core Santander. Sus componentes se conservan en
 * disco (por si se reusan), pero NO se enrutan para que no sean accesibles:
 *   DashboardPage, ScoringPage, CarteraPage, SolicitudNuevaPage,
 *   CreditoDetallePage, AhorrosPage, ClientePage, RecuperacionesPage,
 *   MiCarteraDashboard.
 */

/**
 * Layout protegido: Navbar superior + Sidebar lateral + contenido.
 * Envuelve todas las páginas privadas.
 */
function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <div className="franja-top" />
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="app-content">{children}</main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Panel del comité (privado) */}
      <Route
        path="/solicitudes"
        element={
          <PrivateRoute>
            <AppLayout>
              <SolicitudesBandejaPage />
            </AppLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/solicitudes/:id"
        element={
          <PrivateRoute>
            <AppLayout>
              <SolicitudDetallePage />
            </AppLayout>
          </PrivateRoute>
        }
      />

      {/* Fallback → inicio */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
