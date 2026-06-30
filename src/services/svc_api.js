import axios from 'axios'

/**
 * Cliente HTTP central del Core Santander (FastAPI).
 * Todas las llamadas al backend pasan por aquí.
 *
 *  - Base URL configurable vía VITE_API_URL (por defecto http://localhost:8003).
 *  - Inyecta `Authorization: Bearer <token>` en cada request (token guardado
 *    tras el login).
 *  - Ante un 401 (token inválido/expirado) limpia la sesión y vuelve al login.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8003',
  headers: { 'Content-Type': 'application/json' },
})

export const TOKEN_KEY = 'core_token'
export const USER_KEY = 'core_user'

/**
 * Persiste la sesión devuelta por POST /auth/comite/login.
 * Guarda el token y los datos del comité (perfil, codigo_empleado, asesor_id).
 * @param {{access_token?:string, asesor_id?:string, codigo_empleado?:string, perfil?:string}} data
 * @returns {{asesor_id:?string, codigo_empleado:?string, perfil:?string}}
 */
export function guardarSesion(data) {
  if (data?.access_token) {
    localStorage.setItem(TOKEN_KEY, data.access_token)
  }
  const sesion = {
    asesor_id: data?.asesor_id ?? null,
    codigo_empleado: data?.codigo_empleado ?? null,
    perfil: data?.perfil ?? null,
  }
  localStorage.setItem(USER_KEY, JSON.stringify(sesion))
  return sesion
}

/** Lee la sesión persistida (o null si no hay). */
export function getSesion() {
  const raw = localStorage.getItem(USER_KEY)
  return raw ? JSON.parse(raw) : null
}

/** Limpia token + datos de sesión del almacenamiento. */
export function limpiarSesion() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/**
 * Marca una función heredada del backend anterior (Banco Andino) cuyo endpoint
 * NO existe en el Core Santander. Evita llamar a rutas inventadas devolviendo
 * una promesa rechazada con un mensaje claro.
 * @param {string} nombre
 * @returns {Promise<never>}
 */
export function endpointNoDisponible(nombre) {
  return Promise.reject(
    new Error(`[Core Santander] "${nombre}" no tiene equivalente en esta API y está desactivado.`),
  )
}

// Request interceptor → agrega Authorization: Bearer <token>
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor → ante 401, limpia sesión y vuelve a la página de inicio.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      limpiarSesion()
      if (window.location.pathname !== '/' && window.location.pathname !== '/login') {
        window.location.href = '/'
      }
    }
    return Promise.reject(error)
  },
)

export default api
