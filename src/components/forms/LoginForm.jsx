import { useState } from 'react'

/**
 * Formulario de login del comité. Se ingresa con el código de empleado.
 */
export default function LoginForm({ onSubmit, loading, error }) {
  const [codigoEmpleado, setCodigoEmpleado] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit(codigoEmpleado.trim(), password)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="cod">Código de empleado</label>
        <input
          id="cod"
          type="text"
          value={codigoEmpleado}
          onChange={(e) => setCodigoEmpleado(e.target.value)}
          placeholder="Ej. EMP001"
          autoFocus
          required
        />
      </div>
      <div className="field" style={{ marginTop: 14 }}>
        <label htmlFor="pwd">Contraseña</label>
        <input
          id="pwd"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="(en desarrollo: tu DNI)"
          required
        />
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      <button
        className="btn"
        type="submit"
        disabled={loading}
        style={{ width: '100%', marginTop: 20 }}
      >
        {loading ? 'Ingresando…' : 'Iniciar sesión'}
      </button>
    </form>
  )
}
