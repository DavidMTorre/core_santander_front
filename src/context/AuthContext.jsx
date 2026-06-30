import { createContext, useContext, useState, useCallback } from 'react'
import { login as loginService, logout as logoutService, getSesion } from '../services/svc_auth.js'
import { TOKEN_KEY } from '../services/svc_api.js'

const AuthContext = createContext(null)

/**
 * Provee el estado de sesión a toda la app.
 *
 * El token y los datos del comité los persiste el servicio de auth
 * (svc_auth.login → svc_api.guardarSesion). Aquí NO rearmamos el usuario: solo
 * reflejamos la sesión leyéndola con getSesion(), de modo que `user` siempre
 * tenga los campos reales de la API: { asesor_id, codigo_empleado, perfil }.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => getSesion())

  const login = useCallback(async (codigoEmpleado, password) => {
    const data = await loginService({ codigo_empleado: codigoEmpleado, password })
    // El servicio ya guardó token + sesión { asesor_id, codigo_empleado, perfil }.
    setToken(data.access_token)
    const sesion = getSesion()
    setUser(sesion)
    return sesion
  }, [])

  const logout = useCallback(() => {
    logoutService()
    setToken(null)
    setUser(null)
  }, [])

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token),
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Hook de acceso al contexto de autenticación. */
export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuthContext debe usarse dentro de <AuthProvider>')
  }
  return ctx
}

export default AuthContext
