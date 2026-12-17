import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import '../styles/Login.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(email, password)
      signIn(data)
      navigate('/dashboard')
    } catch (err) {
      const status = err.response?.status
      if (status === 401 || status === 403) {
        setError('Credenciales incorrectas. Verifica tu correo y contraseña.')
      } else if (status === 400) {
        setError('Datos inválidos. Revisa el formato del correo.')
      } else {
        setError('No se pudo conectar con el servidor. Intenta más tarde.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-branding">
          <div className="login-logo">
            <span className="login-logo-icon">⚡</span>
          </div>
          <h1 className="login-brand-name">HelpFlow</h1>
          <p className="login-brand-tagline">
            Sistema de Gestión de Soporte Técnico
          </p>
          <ul className="login-features">
            <li>✔ Gestión centralizada de tickets</li>
            <li>✔ Asignación automática de técnicos</li>
            <li>✔ Seguimiento en tiempo real</li>
            <li>✔ Control de SLA y prioridades</li>
          </ul>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Iniciar sesión</h2>
            <p>Ingresa tus credenciales para continuar</p>
          </div>

          {error && (
            <div className="alert alert-error">
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            <div className="form-group">
              <label htmlFor="email">Correo electrónico</label>
              <div className="input-wrapper">
                <span className="input-icon">✉</span>
                <input
                  id="email"
                  type="email"
                  placeholder="usuario@empresa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  disabled={loading}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary btn-block" disabled={loading}>
              {loading ? (
                <span className="spinner-inline" />
              ) : (
                'Ingresar al sistema'
              )}
            </button>
          </form>

          <p className="login-footer-note">
            Sistema de uso interno corporativo. Acceso restringido a usuarios autorizados.
          </p>
        </div>
      </div>
    </div>
  )
}
