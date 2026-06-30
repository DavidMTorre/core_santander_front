import api, { guardarSesion, limpiarSesion, getSesion } from './svc_api.js'

/**
 * POST /auth/comite/login
 *
 * Body:     { codigo_empleado, password }
 * Respuesta:{ access_token, token_type, asesor_id, codigo_empleado, perfil }
 *
 * El servicio persiste la sesión (token + perfil + codigo_empleado + asesor_id)
 * vía `guardarSesion`. El interceptor de svc_api adjunta el Bearer en el resto
 * de llamadas.
 *
 * Puente temporal: la pantalla de login actual envía `numerodni` (campo del
 * backend anterior). Hasta ajustar la pantalla en el siguiente paso, se acepta
 * y se mapea a `codigo_empleado`.
 *
 * @param {{codigo_empleado?:string, numerodni?:string, codigo?:string, password:string}} credenciales
 * @returns {Promise<{access_token:string, token_type:string, asesor_id:string, codigo_empleado:string, perfil:string}>}
 */
export async function login(credenciales = {}) {
  const codigo_empleado =
    credenciales.codigo_empleado ?? credenciales.codigo ?? credenciales.numerodni
  const { data } = await api.post('/auth/comite/login', {
    codigo_empleado,
    password: credenciales.password,
  })
  guardarSesion(data)
  return data
}

/** Cierra la sesión: limpia token + datos persistidos. */
export function logout() {
  limpiarSesion()
}

export { getSesion }
